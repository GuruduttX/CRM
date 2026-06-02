import { HeroImage } from '@/lib/db/models/HeroImage';
import { config } from '@/config';

export async function selectHeroImage(destination?: string, theme?: string, tourType?: string): Promise<any> {
  try {
    let url = `${config.FRONTEND_URL}/api/cms/images?activeOnly=true`;
    if (theme) {
      url += `&category=${encodeURIComponent(theme)}`;
    }
    
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch images");
    const json = await res.json();
    let images = json.data || [];
    
    if (images.length === 0) {
      // Fallback
      return {
        url: "https://images.unsplash.com/photo-1596422846543-75c6fc197f0a?auto=format&fit=crop&q=80",
        title: "Fallback Default Image"
      };
    }

    // Scoring logic ported from searchHeroImages
    let bestImage = images[0];
    let maxScore = -1;

    for (const img of images) {
      let score = 0;
      
      const titleLower = img.title.toLowerCase();
      const destLower = destination?.toLowerCase() || '';
      
      if (img.category === theme) score += 50;
      
      if (destLower && titleLower.includes(destLower)) score += 30;
      
      const tagsString = (img.tags || []).join(' ').toLowerCase();
      if (destLower && tagsString.includes(destLower)) score += 20;
      if (theme && tagsString.includes(theme.toLowerCase())) score += 10;
      if (tourType && tagsString.includes(tourType.toLowerCase())) score += 10;

      if (score > maxScore) {
        maxScore = score;
        bestImage = img;
      }
    }

    return {
      url: bestImage.image_url,
      title: bestImage.title
    };
  } catch (error) {
    console.error("❌ selectHeroImage API fetch error:", error);
    return {
      url: "https://images.unsplash.com/photo-1596422846543-75c6fc197f0a?auto=format&fit=crop&q=80",
      title: "Fallback Default Image"
    };
  }
}
