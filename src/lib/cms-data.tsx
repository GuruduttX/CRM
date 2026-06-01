import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type CollectionName = 
  | "hotels" 
  | "transports" 
  | "sightseeings" 
  | "specialServices" 
  | "destinations" 
  | "services" 
  | "themes" 
  | "themeAssets" 
  | "media";

export interface BaseRecord {
  id: string;
  [key: string]: any;
}

export type CmsDataState = Record<CollectionName, BaseRecord[]>;

interface CmsDataCtx {
  data: CmsDataState;
  createItem: (collection: CollectionName, item: Omit<BaseRecord, "id">) => void;
  updateItem: (collection: CollectionName, id: string, item: Omit<BaseRecord, "id">) => void;
  deleteItem: (collection: CollectionName, id: string) => void;
}

const CMS_DATA_KEY = "cms-data";

const initialData: CmsDataState = {
  hotels: [
    { id: "H-1", name: "Taj Mahal Palace", destination: "Mumbai", category: "5 Star Luxury", price: 25000, active: true },
    { id: "H-2", name: "The Leela Palace", destination: "Udaipur", category: "5 Star Luxury", price: 35000, active: true },
  ],
  transports: [
    { id: "T-1", type: "Toyota Innova Crysta", category: "SUV", capacity: 6, perDayPrice: 4500, active: true },
    { id: "T-2", type: "Mercedes Benz E-Class", category: "Luxury Sedan", capacity: 4, perDayPrice: 12000, active: true },
  ],
  sightseeings: [
    { id: "S-1", name: "City Palace Tour", destination: "Udaipur", duration: "Half Day", price: 1500, active: true },
  ],
  specialServices: [
    { id: "SS-1", name: "Candlelight Dinner", type: "Romantic", price: 8500, active: true },
  ],
  destinations: [
    { id: "D-1", name: "Udaipur", state: "Rajasthan", country: "India", tags: "Royal, Romantic" },
  ],
  services: [
    { id: "SRV-1", name: "VIP Temple Darshan", category: "Spiritual", description: "Skip the line darshan with priest" },
  ],
  themes: [
    { id: "THM-1", name: "Spiritual Heritage", active: true },
    { id: "THM-2", name: "Luxury Honeymoon", active: true },
    { id: "THM-3", name: "Family Vacation", active: true },
  ],
  themeAssets: [
    { id: "AST-1", name: "Royal Watermark", type: "Watermark" },
  ],
  media: [
    { id: "M-1", url: "https://images.unsplash.com/photo-1596422846543-75c6fc197f0a?auto=format&fit=crop&q=80", name: "Udaipur Palace", category: "Destination" },
  ]
};

const CmsDataContext = createContext<CmsDataCtx | null>(null);

export function CmsDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CmsDataState>(initialData);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedData = window.localStorage.getItem(CMS_DATA_KEY);
    if (savedData) {
      try {
        setData(JSON.parse(savedData));
      } catch (e) {
        console.error("Failed to parse CMS data", e);
      }
    }
    setIsLoaded(true);
  }, []);

  const persistData = (newData: CmsDataState) => {
    setData(newData);
    window.localStorage.setItem(CMS_DATA_KEY, JSON.stringify(newData));
  };

  const createItem = (collection: CollectionName, item: Omit<BaseRecord, "id">) => {
    const id = `REC-${Date.now()}`;
    const nextData = {
      ...data,
      [collection]: [...data[collection], { ...item, id }]
    };
    persistData(nextData);
  };

  const updateItem = (collection: CollectionName, id: string, item: Omit<BaseRecord, "id">) => {
    const nextData = {
      ...data,
      [collection]: data[collection].map(r => r.id === id ? { ...item, id } : r)
    };
    persistData(nextData);
  };

  const deleteItem = (collection: CollectionName, id: string) => {
    const nextData = {
      ...data,
      [collection]: data[collection].filter(r => r.id !== id)
    };
    persistData(nextData);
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
