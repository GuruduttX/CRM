import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { OFFICES } from "./cms/offices";

export type CollectionName = 
  | "hotels" 
  | "transports" 
  | "sightseeings" 
  | "specialServices" 
  | "destinations" 
  | "services" 
  | "themes" 
  | "themeAssets" 
  | "media"
  | "heroImages"
  | "offices"
  | "hotel_services"
  | "transport_services"
  | "trip_services";

export interface BaseRecord {
  id: string;
  [key: string]: any;
}

export type CmsDataState = Record<CollectionName, BaseRecord[]>;

interface CmsDataCtx {
  data: CmsDataState;
  createItem: (collection: CollectionName, item: Omit<BaseRecord, "id">) => Promise<void>;
  updateItem: (collection: CollectionName, id: string, item: Omit<BaseRecord, "id">) => Promise<void>;
  deleteItem: (collection: CollectionName, id: string) => Promise<void>;
}

// Fallback initial data structure so UI doesn't break while loading
const fallbackData: CmsDataState = {
  hotels: [],
  transports: [],
  sightseeings: [],
  specialServices: [],
  destinations: [],
  services: [],
  themes: [],
  themeAssets: [],
  media: [],
  heroImages: [],
  offices: [],
  hotel_services: [],
  transport_services: [],
  trip_services: []
};

const CmsDataContext = createContext<CmsDataCtx | null>(null);

export function CmsDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CmsDataState>(fallbackData);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [imagesRes, recordsRes] = await Promise.all([
          fetch('/api/cms/images'),
          fetch('/api/cms/records')
        ]);

        let newState = { ...fallbackData };

        if (imagesRes.ok) {
          const json = await imagesRes.json();
          newState.heroImages = json.data.map((img: any) => ({
            id: img.image_id, title: img.title, template: img.category, url: img.image_url, tags: img.tags
          }));
        }

        if (recordsRes.ok) {
          const json = await recordsRes.json();
          json.data.forEach((record: any) => {
            const col = record.collectionName as CollectionName;
            if (newState[col]) {
              newState[col].push({ ...record.data, id: record.record_id });
            }
          });
        }

        setData(newState);
      } catch (e) {
        console.error("Failed to load CMS data from MongoDB", e);
      } finally {
        setIsLoaded(true);
      }
    }
    loadData();
  }, []);

  const createItem = async (collection: CollectionName, item: Omit<BaseRecord, "id">) => {
    if (collection === "heroImages") {
      try {
        const res = await fetch('/api/cms/images', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: item.title, category: item.template, image_url: item.url, tags: item.tags })
        });
        const json = await res.json();
        if (json.success) {
          const newImg = { id: json.data.image_id, title: json.data.title, template: json.data.category, url: json.data.image_url, tags: json.data.tags };
          setData(prev => ({ ...prev, heroImages: [newImg, ...prev.heroImages] }));
        }
      } catch (e) { console.error("Failed to save hero image", e); }
      return;
    }

    try {
      const newId = `REC-${Date.now()}`;
      const res = await fetch('/api/cms/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collectionName: collection, data: { ...item, id: newId } })
      });
      if (res.ok) {
        setData(prev => ({ ...prev, [collection]: [...prev[collection], { ...item, id: newId }] }));
      }
    } catch (e) { console.error("Failed to save CMS record", e); }
  };

  const updateItem = async (collection: CollectionName, id: string, item: Omit<BaseRecord, "id">) => {
    if (collection === "heroImages") {
      try {
        const res = await fetch(`/api/cms/images/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: item.title, category: item.template, image_url: item.url, tags: item.tags })
        });
        if (res.ok) {
          setData(prev => ({ ...prev, heroImages: prev.heroImages.map(r => r.id === id ? { ...item, id } : r) }));
        }
      } catch (e) { console.error("Failed to update hero image", e); }
      return;
    }

    try {
      const res = await fetch('/api/cms/records', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collectionName: collection, record_id: id, data: { ...item, id } })
      });
      if (res.ok) {
        setData(prev => ({ ...prev, [collection]: prev[collection].map(r => r.id === id ? { ...item, id } : r) }));
      }
    } catch (e) { console.error("Failed to update CMS record", e); }
  };

  const deleteItem = async (collection: CollectionName, id: string) => {
    if (collection === "heroImages") {
      try {
        const res = await fetch(`/api/cms/images/${id}`, { method: 'DELETE' });
        if (res.ok) setData(prev => ({ ...prev, heroImages: prev.heroImages.filter(r => r.id !== id) }));
      } catch (e) {}
      return;
    }

    try {
      const res = await fetch(`/api/cms/records?collection=${collection}&id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setData(prev => ({ ...prev, [collection]: prev[collection].filter(r => r.id !== id) }));
      }
    } catch (e) {}
  };

  if (!isLoaded) return null;

  return (
    <CmsDataContext.Provider value={{ data, createItem, updateItem, deleteItem }}>
      {children}
    </CmsDataContext.Provider>
  );
}

export function useCmsData() {
  const ctx = useContext(CmsDataContext);
  if (!ctx) throw new Error("useCmsData must be used within CmsDataProvider");
  return ctx;
}
