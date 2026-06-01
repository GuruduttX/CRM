// pdf-templates/index.ts
//
// ══════════════════════════════════════════════════════════════
// MASTER TEMPLATE REGISTRY
//
// HOW TO ADD A NEW TEMPLATE (future developers, read this):
//
//   STEP 1 — Create the template file:
//            pdf-templates/[theme]/[ThemeName]Template.tsx
//            (Copy any existing template and change colors/layout)
//
//   STEP 2 — Import it here (line marked ADD IMPORTS BELOW)
//
//   STEP 3 — Add it to TEMPLATES object (line marked ADD TO TEMPLATES)
//
//   STEP 4 — Add metadata to TEMPLATE_METADATA (line marked ADD METADATA)
//
//   STEP 5 — Add tripType mappings to pickTemplate() (line marked ADD MAPPING)
//
//   That is ALL. No other file needs to change.
// ══════════════════════════════════════════════════════════════

import React from 'react'
import type { TemplateMetadata, FontOption } from './types'
import { SpiritualHeritageTemplate } from './spiritual/SpiritualHeritageTemplate'

// ── ADD IMPORTS BELOW (one line per new template) ────────────
import { HoneymoonTemplate }   from './honeymoon/HoneymoonTemplate'
import { FamilyTemplate }      from './family/FamilyTemplate'
// import { LuxuryTemplate }      from './luxury/LuxuryTemplate'
// import { AdventureTemplate }   from './adventure/AdventureTemplate'
import { BeachTemplate }       from './beach/BeachTemplate'

// ── TEMPLATES MAP ────────────────────────────────────────────
// key must be lowercase, no spaces
export const TEMPLATES: Record<string, React.ComponentType<{ quote: any; fontKey?: string; origin?: string }>> = {
  spiritual: SpiritualHeritageTemplate,

  // ADD TO TEMPLATES (uncomment as each template is built):
  honeymoon:  HoneymoonTemplate,
  family:     FamilyTemplate,
  // luxury:     LuxuryTemplate,
  // adventure:  AdventureTemplate,
  beach:      BeachTemplate,
}

// ── TEMPLATE METADATA (drives the Studio UI dropdowns) ───────
export const TEMPLATE_METADATA: TemplateMetadata[] = [
  {
    key: 'spiritual',
    label: 'Spiritual Heritage',
    description: 'Traditional mandala borders, saffron & maroon, gold accents. Best for pilgrimage & temple tours.',
    tripTypes: ['Spiritual', 'Pilgrimage', 'Dhaam', 'Temple'],
    previewColor: '#6B1A1A',
  },

  // ADD METADATA (uncomment + fill as each template is built):
  {
    key: 'honeymoon',
    label: 'Romantic Honeymoon',
    description: 'Soft rose & gold, floral accents. Best for couples.',
    tripTypes: ['Honeymoon', 'Romantic', 'Couples'],
    previewColor: '#B76E79', // Rose gold to match template
  },
  {
    key: 'family',
    label: 'Family Fun',
    description: 'Warm & friendly layout, activity icons. Best for family trips.',
    tripTypes: ['Family'],
    previewColor: '#5B92E5', // Sky blue to match template
  },
  // {
  //   key: 'luxury',
  //   label: 'Ultra Luxury',
  //   description: 'Dark, editorial, gold foil feel. Best for premium packages.',
  //   tripTypes: ['Luxury', 'Premium', 'VIP'],
  //   previewColor: '#1a1a1a',
  // },
  // {
  //   key: 'adventure',
  //   label: 'Adventure Explorer',
  //   description: 'Bold typography, map-style. Best for trekking & outdoor trips.',
  //   tripTypes: ['Adventure', 'Trek', 'Camping'],
  //   previewColor: '#3B6D11',
  // },
  {
    key: 'beach',
    label: 'Coastal Escape',
    description: 'Aqua & sand palette. Best for beach & island tours.',
    tripTypes: ['Beach', 'Coastal', 'Island'],
    previewColor: '#40E0D0', // Turquoise
  },
]

// ── FONT OPTIONS (drives the Studio font picker) ─────────────
export const FONT_OPTIONS: FontOption[] = [
  { key: 'default',  label: 'Classic Sans',         description: 'Clean, universally readable' },
  { key: 'serif',    label: 'Elegant Serif',        description: 'Traditional, formal look' },
  { key: 'modern',   label: 'Modern Sans',          description: 'Contemporary, minimal' },
  { key: 'courier',  label: 'Typewriter (Courier)', description: 'Vintage, rustic aesthetic' },
]

// ── AI / RULE-BASED TEMPLATE PICKER ──────────────────────────
// Currently uses rule matching. When you are ready to use real AI,
// replace the body of this function with an Anthropic API call.
//
// The function must always return a valid key from TEMPLATES.
export function pickTemplate(tripType: string): string {
  const t = (tripType ?? '').toLowerCase()

  if (t.includes('spiritual') || t.includes('pilgrimage') ||
      t.includes('dhaam')     || t.includes('temple'))       return 'spiritual'

  // ADD MAPPING (add one block per new template):
  if (t.includes('honeymoon') || t.includes('romantic'))   return 'honeymoon'
  if (t.includes('family') || t.includes('kids') || t.includes('holiday')) return 'family'
  // if (t.includes('luxury')    || t.includes('premium'))    return 'luxury'
  // if (t.includes('adventure') || t.includes('trek'))       return 'adventure'
  if (t.includes('beach') || t.includes('coastal') || t.includes('island') || t.includes('goa') || t.includes('maldives')) return 'beach'

  return 'spiritual'  // ← default fallback — change this when more templates exist
}
