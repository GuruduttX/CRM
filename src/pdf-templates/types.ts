// pdf-templates/types.ts
// Single source of truth for the Quote data shape used by ALL templates.
// If you add a new field to the quote in the DB, add it here too.

export interface QuoteHotel {
  id: string
  name: string
  city: string
  stars: string
  roomType: string
  mealPlan: string
  stayNights: unknown[]   // array length = number of nights
}

export interface QuoteDay {
  dayNumber: number
  title: string
  description: string
}

export interface Quote {
  id: string
  tripType: string          // "Spiritual" | "Honeymoon" | "Family" | "Luxury" | "Adventure" | "Beach"

  customerDetails: {
    name: string
    phone: string
    email: string
  }

  tripDetails: {
    destination: string
    startDate: string
    endDate: string
    totalNights: number
    totalDays: number
  }

  travellers: {
    adults: number
    children: number
    infants: number
  }

  pricing: {
    currency: string        // "INR" | "USD"
    gstPercent: number
    totals: {
      sellingPrice: number
      hotel: number
      transport: number
    }
  }

  services: {
    hotels: QuoteHotel[]
  }

  itinerary: {
    days: QuoteDay[]
    inclusions: string[]
    exclusions: string[]
    terms: string
  }
}

// ── Template metadata (used in Studio UI dropdowns) ──────────
export interface TemplateMetadata {
  key: string               // e.g. "spiritual"
  label: string             // e.g. "Spiritual Heritage"
  description: string       // shown in Studio tooltip
  tripTypes: string[]       // which tripTypes this template suits
  previewColor: string      // hex — shown as color swatch in dropdown
}

// ── Font options (used in Studio font picker) ────────────────
export interface FontOption {
  key: string               // e.g. "default" | "serif" | "modern"
  label: string             // e.g. "Classic Serif"
  description: string
}
