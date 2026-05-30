// ============================================================
// SPIRITUAL HERITAGE TEMPLATE
// File: pdf-templates/spiritual/SpiritualHeritageTemplate.tsx
//
// Usage in your API route:
//   import { SpiritualHeritageTemplate } from '@/pdf-templates/spiritual/SpiritualHeritageTemplate'
//   import { renderToBuffer } from '@react-pdf/renderer'
// ============================================================

import React from 'react'
import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
  Font,
  Svg,
  Path,
  Circle,
  Line,
  Rect,
  G,
  Link,
} from '@react-pdf/renderer'

// ─── COLOUR PALETTE ──────────────────────────────────────────
const C = {
  saffron:     '#E8660A',   // deep saffron — primary accent
  saffronLight:'#F5A623',   // lighter saffron — sub-accents
  gold:        '#C9992B',   // antique gold — borders, dividers
  goldLight:   '#E8C96A',   // lighter gold — ornament fills
  maroon:      '#6B1A1A',   // deep maroon — headings, hero bg
  maroonMid:   '#8B2E2E',   // mid maroon — section headers
  maroonLight: '#C26565',   // light maroon — day number circles
  cream:       '#FDF6EC',   // warm cream — page background
  creamDark:   '#F5E9D0',   // slightly darker cream — card backgrounds
  white:       '#FFFFFF',
  textDark:    '#2C1A0E',   // near-black warm — body text
  textMid:     '#5C3D1E',   // warm brown — secondary text
  textLight:   '#8B6B4A',   // muted warm — captions, labels
}

// ─── STYLES ──────────────────────────────────────────────────
const createStyles = (C: any, fontKey: string) => {
  const baseFont = fontKey === 'serif' ? 'Times-Roman' : fontKey === 'courier' ? 'Courier' : 'Helvetica';
  const baseFontBold = fontKey === 'serif' ? 'Times-Bold' : fontKey === 'courier' ? 'Courier-Bold' : 'Helvetica-Bold';
  const baseFontItalic = fontKey === 'serif' ? 'Times-Italic' : fontKey === 'courier' ? 'Courier-Oblique' : 'Helvetica-Oblique';
  
  return StyleSheet.create({

  // Page
  page: {
    backgroundColor: C.cream,
    fontFamily: baseFont,
    paddingTop: 0,
    paddingBottom: 0,
  },

  // ── COVER PAGE ──
  coverPage: {
    backgroundColor: C.maroon,
    width: '100%',
    height: 380, // Half page
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  coverTopBand: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: C.gold,
  },
  coverBottomBand: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: C.gold,
  },
  coverCornerTL: { position: 'absolute', top: 16, left: 16 },
  coverCornerTR: { position: 'absolute', top: 16, right: 16 },
  coverCornerBL: { position: 'absolute', bottom: 16, left: 16 },
  coverCornerBR: { position: 'absolute', bottom: 16, right: 16 },

  coverOmSymbol: {
    fontSize: 64,
    color: C.goldLight,
    fontFamily: baseFontBold,
    marginBottom: 8,
    opacity: 0.8,
  },
  coverDividerTop: {
    width: 280,
    height: 2,
    backgroundColor: C.gold,
    marginBottom: 20,
  },
  coverDividerBottom: {
    width: 280,
    height: 2,
    backgroundColor: C.gold,
    marginTop: 20,
  },
  coverDestination: {
    fontSize: 30,
    color: C.white,
    fontFamily: baseFontBold,
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 6,
  },
  coverSubtitle: {
    fontSize: 13,
    color: C.goldLight,
    textAlign: 'center',
    letterSpacing: 3,
    marginBottom: 24,
  },
  coverTagline: {
    fontSize: 11,
    color: C.saffronLight,
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: 32,
  },
  coverDetailsBox: {
    borderWidth: 1,
    borderColor: C.gold,
    borderRadius: 4,
    paddingVertical: 14,
    paddingHorizontal: 32,
    marginTop: 8,
    alignItems: 'center',
  },
  coverDetailsRow: {
    flexDirection: 'row',
    gap: 28,
    marginBottom: 6,
  },
  coverDetailItem: {
    alignItems: 'center',
  },
  coverDetailLabel: {
    fontSize: 8,
    color: C.goldLight,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  coverDetailValue: {
    fontSize: 13,
    color: C.white,
    fontFamily: baseFontBold,
  },
  coverCustomerSection: {
    marginTop: 32,
    alignItems: 'center',
  },
  coverPreparedFor: {
    fontSize: 9,
    color: C.textLight,
    letterSpacing: 2,
    marginBottom: 4,
  },
  coverCustomerName: {
    fontSize: 18,
    color: C.white,
    fontFamily: baseFontBold,
    letterSpacing: 1,
  },
  coverTitle: {
    fontSize: 42,
    color: '#F4D068',
    fontFamily: baseFontBold,
    textAlign: 'center',
    letterSpacing: 4,
    marginBottom: 8,
  },
  // ── COMPLEX FOOTER ──
  footerWrapper: {
    position: 'absolute',
    bottom: 12,
    left: 18,
    right: 18,
  },
  footerBox: {
    borderWidth: 1,
    borderColor: C.gold,
    backgroundColor: C.cream,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 12,
  },
  footerCol: {
    justifyContent: 'center',
  },
  footerDivider: {
    width: 1,
    height: 32,
    backgroundColor: C.goldLight,
    opacity: 0.5,
  },
  footerTextSm: {
    fontSize: 7,
    color: C.textLight,
    marginBottom: 2,
  },
  footerTextBold: {
    fontSize: 7.5,
    color: C.maroon,
    fontFamily: baseFontBold,
    marginBottom: 3,
    letterSpacing: 0.5,
  },
  footerBottomBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
    gap: 12,
  },
  footerBottomText: {
    fontSize: 8,
    color: C.textDark,
  },

  // ── PAGE LAYOUT ──
  pageInner: {
    flex: 1,
    paddingHorizontal: 36,
    paddingVertical: 28,
  },
  pageBorderOuter: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    bottom: 10,
    borderWidth: 1.5,
    borderColor: C.gold,
    borderRadius: 2,
  },
  pageBorderInner: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    bottom: 14,
    borderWidth: 0.5,
    borderColor: C.goldLight,
    borderRadius: 1,
  },

  // ── SECTION HEADER ──
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    marginTop: 8,
  },
  sectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.saffron,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 13,
    color: C.maroon,
    fontFamily: baseFontBold,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    flex: 1,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.gold,
    marginLeft: 10,
  },

  // ── TRIP SUMMARY STRIP ──
  summaryStrip: {
    backgroundColor: C.maroon,
    borderRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryLabel: {
    fontSize: 7,
    color: C.goldLight,
    letterSpacing: 1.5,
    marginBottom: 3,
  },
  summaryValue: {
    fontSize: 14,
    color: C.white,
    fontFamily: baseFontBold,
  },
  summaryDivider: {
    width: 1,
    height: 32,
    backgroundColor: C.gold,
    opacity: 0.5,
  },

  // ── HOTEL CARD ──
  hotelCard: {
    backgroundColor: C.creamDark,
    borderRadius: 4,
    borderLeftWidth: 3,
    borderLeftColor: C.saffron,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  hotelNightBadge: {
    backgroundColor: C.maroon,
    borderRadius: 3,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignItems: 'center',
    minWidth: 42,
  },
  hotelNightNum: {
    fontSize: 16,
    color: C.white,
    fontFamily: baseFontBold,
  },
  hotelNightLabel: {
    fontSize: 7,
    color: C.goldLight,
    letterSpacing: 1,
  },
  hotelInfo: {
    flex: 1,
  },
  hotelName: {
    fontSize: 12,
    color: C.maroon,
    fontFamily: baseFontBold,
    marginBottom: 3,
  },
  hotelCity: {
    fontSize: 10,
    color: C.textMid,
    marginBottom: 4,
  },
  hotelTagRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  hotelTag: {
    backgroundColor: C.maroon,
    borderRadius: 2,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  hotelTagText: {
    fontSize: 7,
    color: C.white,
    letterSpacing: 0.5,
  },
  hotelTagGold: {
    backgroundColor: C.gold,
    borderRadius: 2,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  hotelTagGoldText: {
    fontSize: 7,
    color: C.maroon,
    fontFamily: baseFontBold,
    letterSpacing: 0.5,
  },

  // ── DAY CARD ──
  dayCard: {
    marginBottom: 14,
    pageBreakInside: 'avoid',
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 10,
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.maroon,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: C.gold,
  },
  dayNumber: {
    fontSize: 12,
    color: C.white,
    fontFamily: baseFontBold,
  },
  dayTitleBox: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: C.gold,
    paddingBottom: 4,
  },
  dayTitle: {
    fontSize: 11,
    color: C.maroon,
    fontFamily: baseFontBold,
    letterSpacing: 0.3,
  },
  dayDescription: {
    fontSize: 9.5,
    color: C.textDark,
    lineHeight: 1.7,
    paddingLeft: 42,
    paddingRight: 4,
  },

  // ── INCLUSIONS / EXCLUSIONS ──
  inExGrid: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 14,
  },
  inExBox: {
    flex: 1,
    borderRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  inclusionBox: {
    backgroundColor: '#F0F7EC',
    borderTopWidth: 3,
    borderTopColor: '#4A7C35',
  },
  exclusionBox: {
    backgroundColor: '#FDF0F0',
    borderTopWidth: 3,
    borderTopColor: C.maroon,
  },
  inExHeading: {
    fontSize: 9,
    fontFamily: baseFontBold,
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  inclusionHeading: { color: '#2E5C1A' },
  exclusionHeading: { color: C.maroon },
  inExItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 5,
    gap: 5,
  },
  inExBullet: {
    fontSize: 9,
    marginTop: 1,
    fontFamily: baseFontBold,
  },
  inclusionBullet: { color: '#4A7C35' },
  exclusionBullet: { color: C.maroon },
  inExText: {
    fontSize: 8.5,
    color: C.textDark,
    flex: 1,
    lineHeight: 1.5,
  },

  // ── PRICING TABLE ──
  pricingCard: {
    backgroundColor: C.maroon,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 14,
    pageBreakInside: 'avoid',
  },
  pricingHeader: {
    backgroundColor: C.maroonMid,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pricingHeaderText: {
    fontSize: 9,
    color: C.goldLight,
    letterSpacing: 2,
    fontFamily: baseFontBold,
  },
  pricingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(201,153,43,0.3)',
  },
  pricingLabel: {
    fontSize: 9,
    color: C.goldLight,
  },
  pricingValue: {
    fontSize: 9,
    color: C.white,
    fontFamily: baseFontBold,
  },
  pricingTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: C.gold,
  },
  pricingTotalLabel: {
    fontSize: 11,
    color: C.maroon,
    fontFamily: baseFontBold,
    letterSpacing: 1,
  },
  pricingTotalValue: {
    fontSize: 14,
    color: C.maroon,
    fontFamily: baseFontBold,
  },

  // ── TERMS ──
  termsBox: {
    borderTopWidth: 1,
    borderTopColor: C.gold,
    paddingTop: 10,
    marginTop: 4,
  },
  termsTitle: {
    fontSize: 8,
    color: C.maroon,
    fontFamily: baseFontBold,
    letterSpacing: 1.5,
    marginBottom: 5,
  },
  termsText: {
    fontSize: 7.5,
    color: C.textLight,
    lineHeight: 1.6,
  },

  // ── FOOTER ──
  footer: {
    position: 'absolute',
    bottom: 22,
    left: 36,
    right: 36,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 0.5,
    borderTopColor: C.gold,
    paddingTop: 6,
  },
  footerLeft: {
    fontSize: 7,
    color: C.textLight,
    letterSpacing: 1,
  },
  footerCenter: {
    fontSize: 9,
    color: C.gold,
    fontFamily: baseFontBold,
    letterSpacing: 2,
  },
  footerRight: {
    fontSize: 7,
    color: C.textLight,
  },
})
}

// ─── SMALL SVG HELPERS ────────────────────────────────────────

// Corner ornament — 4 petals around a dot, drawn with SVG
const CornerOrnament = ({ size = 40, color = C.gold }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40">
    {/* Outer ring */}
    <Circle cx="20" cy="20" r="18" stroke={color} strokeWidth="0.5" fill="none" />
    {/* Inner ring */}
    <Circle cx="20" cy="20" r="12" stroke={color} strokeWidth="0.5" fill="none" />
    {/* Cross lines */}
    <Line x1="2" y1="20" x2="38" y2="20" stroke={color} strokeWidth="0.5" />
    <Line x1="20" y1="2" x2="20" y2="38" stroke={color} strokeWidth="0.5" />
    {/* Diagonal lines */}
    <Line x1="7" y1="7" x2="33" y2="33" stroke={color} strokeWidth="0.3" />
    <Line x1="33" y1="7" x2="7" y2="33" stroke={color} strokeWidth="0.3" />
    {/* Petal dots at cardinal points */}
    <Circle cx="20" cy="4"  r="1.5" fill={color} />
    <Circle cx="20" cy="36" r="1.5" fill={color} />
    <Circle cx="4"  cy="20" r="1.5" fill={color} />
    <Circle cx="36" cy="20" r="1.5" fill={color} />
    {/* Centre dot */}
    <Circle cx="20" cy="20" r="3" fill={color} />
  </Svg>
)

// Horizontal lotus divider
const LotusDivider = ({ width = 460 }: { width?: number }) => (
  <Svg width={width} height={18} viewBox={`0 0 ${width} 18`}>
    <Line x1="0" y1="9" x2={width} y2="9" stroke={C.gold} strokeWidth="0.5" />
    {/* Centre diamond */}
    <Path d={`M${width/2 - 8} 9 L${width/2} 2 L${width/2 + 8} 9 L${width/2} 16 Z`}
          fill={C.gold} />
    {/* Side petals */}
    <Path d={`M${width/2 - 24} 9 L${width/2 - 16} 4 L${width/2 - 8} 9 L${width/2 - 16} 14 Z`}
          fill="none" stroke={C.gold} strokeWidth="0.7" />
    <Path d={`M${width/2 + 24} 9 L${width/2 + 16} 4 L${width/2 + 8} 9 L${width/2 + 16} 14 Z`}
          fill="none" stroke={C.gold} strokeWidth="0.7" />
    {/* Outer dots */}
    <Circle cx={width/2 - 34} cy="9" r="1.5" fill={C.gold} />
    <Circle cx={width/2 + 34} cy="9" r="1.5" fill={C.gold} />
    <Circle cx={width/2 - 44} cy="9" r="1"   fill={C.gold} opacity="0.5" />
    <Circle cx={width/2 + 44} cy="9" r="1"   fill={C.gold} opacity="0.5" />
  </Svg>
)

// Mandala-esque border ornament strip for section tops
const BorderStrip = ({ width = 460 }: { width?: number }) => (
  <Svg width={width} height={12} viewBox={`0 0 ${width} 12`}>
    <Line x1="0" y1="6" x2={width} y2="6" stroke={C.gold} strokeWidth="0.4" />
    {/* Repeating diamond pattern */}
    {Array.from({ length: Math.floor(width / 20) }).map((_, i) => {
      const x = 10 + i * 20
      return (
        <G key={i}>
          <Path d={`M${x} 3 L${x + 4} 6 L${x} 9 L${x - 4} 6 Z`}
                fill={i % 3 === 0 ? C.gold : 'none'}
                stroke={C.gold}
                strokeWidth="0.4" />
        </G>
      )
    })}
  </Svg>
)

// ─── HELPER: Format date ──────────────────────────────────────
const fmtDate = (d: string) => {
  if (!d) return ''
  const date = new Date(d)
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

// ─── HELPER: Format currency ─────────────────────────────────
const fmtCurrency = (currency: string, amount: number) => {
  const symbol = currency === 'INR' ? '₹' : (currency === 'USD' ? '$' : currency + ' ')
  return `${symbol}${Number(amount).toLocaleString('en-IN')}`
}

// ─── TYPE ─────────────────────────────────────────────────────
interface Quote {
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
    currency: string
    gstPercent: number
    totals: {
      sellingPrice: number
      hotel: number
      transport: number
      flight?: number
      extra?: number
    }
  }
  services: {
    hotels: Array<{
      id: string
      name: string
      city: string
      stars: string
      roomType: string
      mealPlan: string
      stayNights: unknown[]
    }>
    hotelInclusions?: any[]
    transports?: any[]
    extraTransports?: any[]
    flights?: any[]
    extras?: any[]
  }
  itinerary: {
    days: Array<{
      dayNumber: number
      title: string
      description: string
    }>
    inclusions: string[]
    exclusions: string[]
    terms: string
  }
}

export function SpiritualHeritageTemplate({ quote, fontKey, origin }: { quote: Quote, fontKey?: string, origin?: string }) {
  const isServer = typeof window === 'undefined'
  const getAsset = (path: string) => isServer && origin ? `${origin}${path}` : path
  const S = createStyles(C, fontKey || 'default')
  const baseFont = fontKey === 'serif' ? 'Times-Roman' : fontKey === 'courier' ? 'Courier' : 'Helvetica';
  const baseFontBold = fontKey === 'serif' ? 'Times-Bold' : fontKey === 'courier' ? 'Courier-Bold' : 'Helvetica-Bold';
  const baseFontItalic = fontKey === 'serif' ? 'Times-Italic' : fontKey === 'courier' ? 'Courier-Oblique' : 'Helvetica-Oblique';


// ─── SHARED: Page border ornaments ───────────────────────────
const WatermarkPattern = ({ getAsset }: { getAsset: (p: string) => string }) => (
  <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: -2, overflow: 'hidden' }}>
    {Array.from({ length: 7 }).map((_, row) => (
      <View key={row} style={{ flexDirection: 'row', marginTop: row === 0 ? -20 : 120, marginLeft: row % 2 === 0 ? -60 : 30 }}>
        {Array.from({ length: 4 }).map((_, col) => (
           <Image 
             key={col} 
             src={getAsset("/logo.png")}
             style={{ width: 160, height: 80, objectFit: 'contain', opacity: 0.08, transform: 'rotate(-25deg)', marginRight: 80 }} 
           />
        ))}
      </View>
    ))}
  </View>
)

const PageBorders = ({ getAsset }: { getAsset: (p: string) => string }) => (
  <View fixed style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: -1 }}>
    <WatermarkPattern getAsset={getAsset} />
    <View style={S.pageBorderOuter} />
    <View style={S.pageBorderInner} />
    {/* Corner ornaments */}
    <View style={{ position: 'absolute', top: 18, left: 18 }}><CornerOrnament size={28} /></View>
    <View style={{ position: 'absolute', top: 18, right: 18 }}><CornerOrnament size={28} /></View>
    <View style={{ position: 'absolute', bottom: 90, left: 18 }}><CornerOrnament size={28} /></View>
    <View style={{ position: 'absolute', bottom: 90, right: 18 }}><CornerOrnament size={28} /></View>
  </View>
)

// ─── SHARED: Complex Footer ─────────────────────────────────────
const PageFooter = ({ quote, getAsset }: { quote: Quote, getAsset: (p: string) => string }) => {
  const customerState = (quote.customerDetails as any)?.state?.toLowerCase() || ''
  const tourState = quote.tripDetails?.destination?.toLowerCase() || ''

  const offices: Record<string, { city: string, phone: string }> = {
    'uttar pradesh': { city: 'Varanasi Office', phone: '+91 92355 66777' },
    'maharashtra': { city: 'Mumbai Office', phone: '+91 98888 77777' },
    'delhi': { city: 'Delhi Office', phone: '+91 99999 88888' },
    'main': { city: 'Noida Head Office', phone: '+91 98102 33445' }
  }

  const localOffices = []
  if (offices[customerState]) localOffices.push(offices[customerState])
  if (offices[tourState] && tourState !== customerState) localOffices.push(offices[tourState])
  if (localOffices.length === 0) localOffices.push(offices['main'])

  return (
    <View style={S.footerWrapper} fixed>
      <View style={S.footerBox}>
        {/* Logo */}
        <View style={[S.footerCol, { flex: 0.8 }]}>
          <Image src={getAsset("/logo.png")} style={{ height: 28, objectFit: 'contain' }} />
        </View>
        <View style={S.footerDivider} />
        
        {/* Thank you */}
        <View style={[S.footerCol, { flex: 1.2 }]}>
          <Text style={{ fontSize: 9.5, color: C.maroon, fontStyle: 'italic', lineHeight: 1.4 }}>
            Thank you for trusting us with your sacred journey.
          </Text>
        </View>
        <View style={S.footerDivider} />
        
        {/* Corporate Office */}
        <View style={[S.footerCol, { flex: 1.1 }]}>
          <Text style={S.footerTextBold}>CORPORATE OFFICE</Text>
          <Text style={S.footerTextSm}>A-24, Sector 62, Noida</Text>
          <Text style={S.footerTextSm}>Uttar Pradesh - 201309, India</Text>
        </View>
        <View style={S.footerDivider} />
        
        {/* Contact */}
        <View style={[S.footerCol, { flex: 1.3 }]}>
          <Text style={S.footerTextSm}>+91 98102 33445</Text>
          <Link src="mailto:info@experiencemyindia.com" style={{ textDecoration: 'none' }}>
            <Text style={S.footerTextSm}>info@experiencemyindia.com</Text>
          </Link>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
            <Link src="https://instagram.com/experiencemyindia" style={{ textDecoration: 'none' }}>
              <Text style={S.footerTextSm}>Instagram</Text>
            </Link>
            <Link src="https://linkedin.com/company/experiencemyindia" style={{ textDecoration: 'none' }}>
              <Text style={S.footerTextSm}>LinkedIn</Text>
            </Link>
          </View>
        </View>
        <View style={S.footerDivider} />
        
        {/* Support */}
        <View style={[S.footerCol, { flex: 1.1 }]}>
          <Text style={S.footerTextBold}>WE ARE HERE FOR YOU</Text>
          {localOffices.map((office, idx) => (
            <View key={idx} style={{ marginBottom: 4 }}>
              <Text style={S.footerTextSm}>{office.city}</Text>
              <Text style={S.footerTextSm}>{office.phone}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Bottom Bar */}
      <View style={S.footerBottomBar}>
        <Text style={S.footerBottomText}>Prepared for {quote.customerDetails?.name}</Text>
        <Text style={{ color: C.goldLight, fontSize: 8 }}>|</Text>
        <Text style={S.footerBottomText}>Thank You</Text>
      </View>
    </View>
  )
}

// ─── SHARED: Section Header ───────────────────────────────────
const SectionHeader = ({ title }: { title: string }) => (
  <View style={S.sectionHeader}>
    <View style={S.sectionDot} />
    <Text style={S.sectionTitle}>{title}</Text>
    <View style={S.sectionLine} />
  </View>
)

// ═══════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════


  const { customerDetails, tripDetails, travellers, pricing, services, itinerary } = quote
  const totalTravellers = travellers.adults + travellers.children + travellers.infants

  const heroBlock = (quote as any).editableItinerary?.blocks?.find((b: any) => b.type === 'HeroBanner')
  const heroImage = heroBlock?.data?.heroImage || "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?q=80&w=1200&auto=format&fit=crop"
  const defaultHeading = `${tripDetails.totalDays} DAYS\n${tripDetails.destination.toUpperCase()} TOUR PACKAGE`
  const customHeading = heroBlock?.data?.heading || defaultHeading
  const headingColor = heroBlock?.data?.headingColor || C.goldLight

  const defaultSubtitle = "✧ A Sacred Journey of the Soul ✧"
  const customSubtitle = heroBlock?.data?.subtitle || defaultSubtitle
  const subtitleColor = heroBlock?.data?.subtitleColor || C.goldLight

  return (
    <Document
      title={`${tripDetails.destination} — ${customerDetails.name}`}
      author="Experience My India"
      subject="Spiritual Tour Itinerary"
    >
      <Page size="A4" style={[S.page, { paddingTop: 60, paddingBottom: 110 }]} wrap={true}>
        
        <PageBorders getAsset={getAsset} />
        <PageFooter quote={quote} getAsset={getAsset} />

        {/* ══════════════════════════════════════
            COVER BANNER (TOP HALF)
        ══════════════════════════════════════ */}
        <View style={[S.coverPage, { padding: 40, marginTop: -60 }]} wrap={false}>
          
          {/* Background Image & Overlay */}
          <Image 
            src={heroImage} 
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, objectFit: 'cover' }} 
          />
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#000', opacity: 0.3 }} />

          {/* Top Logo (Experience My India) */}
          <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, marginBottom: 'auto', marginTop: 20 }}>
            <Image 
              src={getAsset("/logo.png")}
              style={{ width: 120, height: 50, objectFit: 'contain' }}
            />
          </View>

          {/* Main Title */}
          <Text style={[S.coverTitle, { color: headingColor }]}>{customHeading}</Text>
          <Text style={[S.coverSubtitle, { color: subtitleColor }]}>{customSubtitle}</Text>
          
          <View style={{ height: 20 }} />
        </View>

        {/* ══════════════════════════════════════
            CONTENT FLOW (OVERVIEW, ITINERARY, ETC)
        ══════════════════════════════════════ */}
        <View style={[S.pageInner, { paddingTop: 24 }]}>

          {/* Details Bar (replaces the glass box) */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 20, marginBottom: 30, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.gold, paddingVertical: 12 }}>
             <View style={{ alignItems: 'center' }}>
                <Text style={{ fontSize: 7, color: C.textLight, letterSpacing: 1.5, marginBottom: 3 }}>DURATION</Text>
                <Text style={{ fontSize: 11, color: C.maroon, fontFamily: baseFontBold }}>{tripDetails.totalNights}N / {tripDetails.totalDays}D</Text>
             </View>
             <View style={{ alignItems: 'center' }}>
                <Text style={{ fontSize: 7, color: C.textLight, letterSpacing: 1.5, marginBottom: 3 }}>DEPARTURE</Text>
                <Text style={{ fontSize: 11, color: C.maroon, fontFamily: baseFontBold }}>{fmtDate(tripDetails.startDate) || '—'}</Text>
             </View>
             <View style={{ alignItems: 'center' }}>
                <Text style={{ fontSize: 7, color: C.textLight, letterSpacing: 1.5, marginBottom: 3 }}>RETURN</Text>
                <Text style={{ fontSize: 11, color: C.maroon, fontFamily: baseFontBold }}>{fmtDate(tripDetails.endDate) || '—'}</Text>
             </View>
             <View style={{ alignItems: 'center' }}>
                <Text style={{ fontSize: 7, color: C.textLight, letterSpacing: 1.5, marginBottom: 3 }}>TRAVELLERS</Text>
                <Text style={{ fontSize: 11, color: C.maroon, fontFamily: baseFontBold }}>{totalTravellers} Pax</Text>
             </View>
          </View>

          {/* Page heading */}
          <Text style={{ fontSize: 18, color: C.maroon, fontFamily: baseFontBold,
                         textAlign: 'center', letterSpacing: 2, marginBottom: 4 }}>
            YOUR SACRED JOURNEY
          </Text>
          <View style={{ alignItems: 'center', marginBottom: 16 }}>
            <LotusDivider width={400} />
          </View>

          {/* Accommodation header */}
          {services?.hotels?.length ? (
            <>
              <SectionHeader title="ACCOMMODATION DETAILS" />
              <View style={{ marginBottom: 10 }}>
                <BorderStrip width={468} />
              </View>

              {/* Hotel cards */}
              {services.hotels.map((hotel) => (
                <View key={hotel.id} style={S.hotelCard} wrap={false}>
                  {/* Night badge */}
                  <View style={S.hotelNightBadge}>
                    <Text style={S.hotelNightNum}>
                      {hotel.stayNights?.map((n: any) => typeof n === 'string' ? n.replace('night_', '') : '').join(', ') || 0}
                    </Text>
                    <Text style={S.hotelNightLabel}>
                      {hotel.stayNights?.length > 1 ? 'NIGHTS' : 'NIGHT'}
                    </Text>
                  </View>

                  {/* Hotel info */}
                  <View style={S.hotelInfo}>
                    <Text style={S.hotelName}>{hotel.name}</Text>
                    <Text style={S.hotelCity}>{hotel.city}</Text>
                    <View style={S.hotelTagRow}>
                      <View style={S.hotelTagGold}>
                        <Text style={S.hotelTagGoldText}>{hotel.stars}</Text>
                      </View>
                      <View style={S.hotelTag}>
                        <Text style={S.hotelTagText}>{hotel.roomType}</Text>
                      </View>
                      <View style={S.hotelTag}>
                        <Text style={S.hotelTagText}>{hotel.mealPlan}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </>
          ) : null}

          {/* Contact details */}
          <View style={{ marginTop: 12, marginBottom: 4 }}>
            <LotusDivider width={468} />
          </View>
          <View style={{ flexDirection: 'row', gap: 20, marginTop: 10, marginBottom: 24 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 7, color: C.textLight, letterSpacing: 1.5, marginBottom: 3 }}>CONTACT</Text>
              <Text style={{ fontSize: 10, color: C.textDark, fontFamily: baseFontBold }}>{customerDetails.phone}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 7, color: C.textLight, letterSpacing: 1.5, marginBottom: 3 }}>EMAIL</Text>
              <Text style={{ fontSize: 10, color: C.textDark, fontFamily: baseFontBold }}>{customerDetails.email}</Text>
            </View>
          </View>

          {itinerary?.days?.length ? (
            <>
              <Text style={{ fontSize: 18, color: C.maroon, fontFamily: baseFontBold,
                             textAlign: 'center', letterSpacing: 2, marginBottom: 4, marginTop: 24 }}>
                DAY-WISE SACRED ITINERARY
              </Text>
              <View style={{ alignItems: 'center', marginBottom: 16 }}>
                <LotusDivider width={400} />
              </View>

              {itinerary.days.map((day) => (
                <View key={day.dayNumber} style={S.dayCard} wrap={false}>
                  <View style={S.dayHeader}>
                    <View style={S.dayCircle}>
                      <Text style={S.dayNumber}>{day.dayNumber}</Text>
                    </View>
                    <View style={S.dayTitleBox}>
                      <Text style={S.dayTitle}>{day.title}</Text>
                    </View>
                  </View>
                  <Text style={S.dayDescription}>{day.description}</Text>
                </View>
              ))}
            </>
          ) : null}

          <Text style={{ fontSize: 18, color: C.maroon, fontFamily: baseFontBold,
                         textAlign: 'center', letterSpacing: 2, marginBottom: 4, marginTop: 24 }}>
            PACKAGE DETAILS
          </Text>
          <View style={{ alignItems: 'center', marginBottom: 16 }}>
            <LotusDivider width={400} />
          </View>

          {(itinerary?.inclusions?.length || itinerary?.exclusions?.length) ? (
            <>
              {/* Inclusions & Exclusions */}
              <SectionHeader title="INCLUSIONS & EXCLUSIONS" />
              <View style={S.inExGrid} wrap={false}>
                {/* Inclusions */}
                <View style={[S.inExBox, S.inclusionBox]}>
                  <Text style={[S.inExHeading, S.inclusionHeading]}>✓ INCLUDED</Text>
                  {itinerary?.inclusions?.map((item, i) => (
                    <View key={i} style={S.inExItem}>
                      <Text style={[S.inExBullet, S.inclusionBullet]}>•</Text>
                      <Text style={S.inExText}>{item}</Text>
                    </View>
                  ))}
                </View>

                {/* Exclusions */}
                <View style={[S.inExBox, S.exclusionBox]}>
                  <Text style={[S.inExHeading, S.exclusionHeading]}>✗ EXCLUDED</Text>
                  {itinerary?.exclusions?.map((item, i) => (
                    <View key={i} style={S.inExItem}>
                      <Text style={[S.inExBullet, S.exclusionBullet]}>•</Text>
                      <Text style={S.inExText}>{item}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </>
          ) : null}

          <View style={{ marginBottom: 14 }}>
            <LotusDivider width={468} />
          </View>

          {/* Pricing */}
          <SectionHeader title="INVESTMENT SUMMARY" />
          <View style={S.pricingCard} wrap={false}>
            <View style={S.pricingHeader}>
              <Text style={S.pricingHeaderText}>COST BREAKDOWN</Text>
              <Text style={S.pricingHeaderText}>{pricing.currency}</Text>
            </View>
            {(() => {
              const totalHotelInclusions = services?.hotelInclusions?.reduce((sum: number, inc: any) => sum + (inc.totalPrice || 0), 0) || 0;
              const hotelTotal = pricing?.totals?.hotel || 0;
              const roomTotal = hotelTotal - totalHotelInclusions;
              
              const rows = [];
              if (roomTotal > 0) {
                rows.push(
                  <View key="hotel-rooms" style={S.pricingRow}>
                    <Text style={S.pricingLabel}>Accommodation (Rooms)</Text>
                    <Text style={S.pricingValue}>{fmtCurrency(pricing?.currency || 'INR', roomTotal)}</Text>
                  </View>
                );
              }

              services?.hotelInclusions?.forEach((inc: any, i: number) => {
                if (inc.totalPrice > 0) {
                  rows.push(
                    <View key={`hi-${i}`} style={S.pricingRow}>
                      <Text style={S.pricingLabel}>{inc.service}</Text>
                      <Text style={S.pricingValue}>{fmtCurrency(pricing?.currency || 'INR', inc.totalPrice)}</Text>
                    </View>
                  );
                }
              });

              services?.transports?.forEach((t: any, i: number) => {
                const p = t.pricing?.reduce((acc: number, pr: any) => acc + (pr.totalPrice ?? (pr.given * pr.qty)), 0) || 0;
                if (p > 0) {
                  rows.push(
                    <View key={`t-${i}`} style={S.pricingRow}>
                      <Text style={S.pricingLabel}>{t.serviceLocations || 'Cab Service'} {t.serviceType ? `(${t.serviceType})` : ''}</Text>
                      <Text style={S.pricingValue}>{fmtCurrency(pricing?.currency || 'INR', p)}</Text>
                    </View>
                  );
                }
              });

              services?.extraTransports?.forEach((ext: any, i: number) => {
                if ((ext.totalPrice || 0) > 0) {
                  rows.push(
                    <View key={`et-${i}`} style={S.pricingRow}>
                      <Text style={S.pricingLabel}>{ext.service || 'Extra Transport'}</Text>
                      <Text style={S.pricingValue}>{fmtCurrency(pricing?.currency || 'INR', ext.totalPrice)}</Text>
                    </View>
                  );
                }
              });

              services?.flights?.forEach((f: any, i: number) => {
                const p = f.pricing?.totalPrice ?? f.costPrice ?? 0;
                if (p > 0) {
                  rows.push(
                    <View key={`f-${i}`} style={S.pricingRow}>
                      <Text style={S.pricingLabel}>Flight: {f.segments?.[0]?.title || 'Route'}</Text>
                      <Text style={S.pricingValue}>{fmtCurrency(pricing?.currency || 'INR', p)}</Text>
                    </View>
                  );
                }
              });

              services?.extras?.forEach((e: any, i: number) => {
                const p = e.pricing?.totalPrice ?? e.totalPrice ?? 0;
                if (p > 0) {
                  rows.push(
                    <View key={`ex-${i}`} style={S.pricingRow}>
                      <Text style={S.pricingLabel}>{e.serviceName || 'Extra Service'}</Text>
                      <Text style={S.pricingValue}>{fmtCurrency(pricing?.currency || 'INR', p)}</Text>
                    </View>
                  );
                }
              });

              return rows;
            })()}
            <View style={S.pricingRow}>
              <Text style={S.pricingLabel}>GST ({pricing?.gstPercent || 0}%)</Text>
              <Text style={S.pricingValue}>Included</Text>
            </View>
            <View style={S.pricingTotalRow}>
              <Text style={S.pricingTotalLabel}>TOTAL PACKAGE PRICE</Text>
              <Text style={S.pricingTotalValue}>{fmtCurrency(pricing?.currency || 'INR', pricing?.totals?.sellingPrice || 0)}</Text>
            </View>
          </View>

          {/* Terms */}
          {itinerary?.terms ? (
            <View style={S.termsBox} wrap={false}>
              <Text style={S.termsTitle}>TERMS & CONDITIONS</Text>
              <Text style={S.termsText}>{itinerary.terms}</Text>
            </View>
          ) : null}

          {/* Closing blessings */}
          <View style={{ alignItems: 'center', marginTop: 20 }} wrap={false}>
            <LotusDivider width={300} />
            <Text style={{ fontSize: 10, color: C.maroon, fontStyle: 'italic',
                           textAlign: 'center', marginTop: 10, letterSpacing: 0.5 }}>
              "May your sacred journey be filled with divine blessings and inner peace."
            </Text>
          </View>

        </View>
      </Page>
    </Document>
  )
}
