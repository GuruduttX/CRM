import { Quote } from '@/lib/crm-data';
import { selectBestTemplate } from './template-engine';
import { selectHeroImage } from './hero-engine';
import { generateTitle } from './title-engine';
import { selectOffice } from './office-engine';
import { Office } from '@/lib/cms/offices';

export interface AIPickerResult {
  templateKey: string;
  heroImageUrl: string;
  generatedTitle: string;
  subtitle: string;
  office: Office;
  reasoning?: string;
}

/**
 * Orchestrates the full System logic to generate defaults for a quote
 */
export async function generateItineraryDefaults(quote: Quote): Promise<AIPickerResult> {
  console.log("System: Analyzing Customer Data...");
  
  const dest = quote.tripDetails?.destination;
  const tourType = quote.preferences?.tripType || (quote as any).tripType;
  const custState = (quote.customerDetails as any)?.state;
  const custCountry = (quote.customerDetails as any)?.country || "India";
  const budget = (quote as any).budget?.totalAmount || quote.preferences?.budgetType || "Unknown";
  
  const destState = dest; 
  const destCountry = dest?.toLowerCase().includes("maldives") || dest?.toLowerCase().includes("thailand") || dest?.toLowerCase().includes("europe") ? dest : "India";

  // Step 2: Choose best template
  const templateKey = selectBestTemplate(quote);
  
  const theme = templateKey === 'luxury' ? 'Luxury' 
              : templateKey === 'honeymoon' ? 'Romantic' 
              : templateKey === 'spiritual' ? 'Spiritual'
              : templateKey === 'family' ? 'Family'
              : 'Standard';

  // Internal System Reasoning
  const reasoning = `Selected Template: [${templateKey.toUpperCase()}]. Reason: Destination is ${dest}, Tour Type is ${tourType}, Budget is ${budget}. Theme matched to ${theme}.`;
  console.log(`System Reasoning: ${reasoning}`);

  // Step 3 & 4: Titles
  const generatedTitle = generateTitle(dest, theme, tourType);
  const subtitle = "✧ A Curated Experience Just For You ✧";
  
  // Step 5: Select best matching hero image from CMS DB
  const heroImage = await selectHeroImage(dest, theme, tourType);
  
  const office = selectOffice(destState, destCountry, custState, custCountry);

  return {
    templateKey,
    heroImageUrl: heroImage.url,
    generatedTitle,
    subtitle,
    office,
    reasoning
  };
}
