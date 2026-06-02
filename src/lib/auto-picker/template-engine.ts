import { TEMPLATE_METADATA } from '@/pdf-templates';
import { Quote } from '@/lib/crm-data';

export function selectBestTemplate(quote: Quote): string {
  const destination = quote.tripDetails?.destination?.toLowerCase() || "";
  const tripType = quote.preferences?.tripType?.toLowerCase() || (quote as any).tripType?.toLowerCase() || "";
  const combinedString = `${destination} ${tripType}`;

  let bestMatch = 'spiritual'; // Default fallback
  let highestScore = -1;

  for (const template of TEMPLATE_METADATA) {
    let score = 0;

    // Check against template trip types
    for (const type of template.tripTypes) {
      if (combinedString.includes(type.toLowerCase())) {
        score += 10;
      }
    }

    // Additional specific rules
    if (template.key === 'spiritual' && (combinedString.includes('varanasi') || combinedString.includes('ayodhya') || combinedString.includes('temple') || combinedString.includes('dhaam'))) {
      score += 20;
    }
    if (template.key === 'honeymoon' && (combinedString.includes('maldives') || combinedString.includes('bali') || combinedString.includes('romantic'))) {
      score += 20;
    }
    if (template.key === 'beach' && (combinedString.includes('goa') || combinedString.includes('andaman') || combinedString.includes('island'))) {
      score += 20;
    }

    if (score > highestScore) {
      highestScore = score;
      bestMatch = template.key;
    }
  }

  return bestMatch;
}
