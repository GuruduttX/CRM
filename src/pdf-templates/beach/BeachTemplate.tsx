import React from 'react'
import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
  Svg,
  Path,
  Circle,
  Line,
} from '@react-pdf/renderer'
import { PremiumFooter } from '../shared/PremiumFooter'
import { PremiumWatermark } from '../shared/PremiumWatermark'

// ─── COLOUR PALETTE ──────────────────────────────────────────
const C = {
  oceanBlue:  '#006994',
  turquoise:  '#40E0D0',
  softWhite:  '#F8FBFC',
  sandyBeige: '#F5DEB3',
  coral:      '#FF7F50',
  seafoam:    '#9FE2BF',
  gold:       '#D4AF37',
  textDark:   '#1A2530',
  textMuted:  '#5C7182',
  white:      '#FFFFFF',
}

const createStyles = (fontKey: string) => {
  const baseFont = fontKey === 'serif' ? 'Times-Roman' : fontKey === 'courier' ? 'Courier' : 'Helvetica';
  const baseFontBold = fontKey === 'serif' ? 'Times-Bold' : fontKey === 'courier' ? 'Courier-Bold' : 'Helvetica-Bold';
  const baseFontItalic = fontKey === 'serif' ? 'Times-Italic' : fontKey === 'courier' ? 'Courier-Oblique' : 'Helvetica-Oblique';
  
  // Enforcing an elegant serif for headings in this template, falling back to chosen font for body if desired.
  // Actually, to keep it consistent with the engine, we will use baseFontBold but simulate a magazine feel.
  const headingFont = 'Times-Bold'; // forcing elegant serif for headings
  const headingFontItalic = 'Times-Italic';
  
  return StyleSheet.create({
    page: {
      backgroundColor: C.softWhite,
      fontFamily: baseFont,
      paddingTop: 48,
      paddingBottom: 80,
      paddingHorizontal: 48,
    },
    
    // ── HERO COVER ──
    coverPage: {
      height: 380,
      marginTop: -48,
      marginHorizontal: -48,
      marginBottom: 24,
      position: 'relative',
      backgroundColor: C.oceanBlue,
      overflow: 'hidden',
    },
    coverImage: {
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      objectFit: 'cover',
      opacity: 0.85,
    },
    coverOverlay: {
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: C.oceanBlue,
      opacity: 0.2,
    },
    coverContent: {
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 40,
    },
    coverFrame: {
      borderWidth: 2,
      borderColor: C.sandyBeige,
      padding: 40,
      alignItems: 'center',
      backgroundColor: 'rgba(255,255,255,0.1)',
    },
    coverTagline: {
      fontSize: 14,
      color: C.sandyBeige,
      fontFamily: headingFontItalic,
      letterSpacing: 2,
      marginBottom: 16,
    },
    coverTitle: {
      fontSize: 28,
      color: C.white,
      fontFamily: headingFont,
      textAlign: 'center',
      textTransform: 'uppercase',
      letterSpacing: 4,
      lineHeight: 1.2,
      marginBottom: 20,
    },
    coverDivider: {
      width: 60,
      height: 2,
      backgroundColor: C.coral,
      marginBottom: 20,
    },
    coverDetails: {
      fontSize: 10,
      color: C.white,
      fontFamily: baseFont,
      letterSpacing: 2,
      textTransform: 'uppercase',
      marginBottom: 6,
    },
    detailsBar: {
      flexDirection: 'row', 
      justifyContent: 'center', 
      gap: 30, 
      marginBottom: 30, 
      borderTopWidth: 1, 
      borderBottomWidth: 1, 
      borderColor: C.seafoam, 
      paddingVertical: 12,
    },
    detailsItem: {
      alignItems: 'center',
    },
    detailsLabel: {
      fontSize: 8,
      color: C.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 1.5,
      marginBottom: 4,
    },
    detailsValue: {
      fontSize: 12,
      color: C.oceanBlue,
      fontFamily: headingFont,
    },
    
    // ── PAGE LAYOUT ──
    pageInner: {
      paddingHorizontal: 0,
    },
    
    // ── SECTIONS ──
    section: {
      marginBottom: 32,
    },
    sectionTitleBox: {
      alignItems: 'center',
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: 24,
      color: C.oceanBlue,
      fontFamily: headingFont,
      textTransform: 'uppercase',
      letterSpacing: 2,
      marginBottom: 8,
    },
    sectionTitleLine: {
      width: 40,
      height: 2,
      backgroundColor: C.turquoise,
    },
    introText: {
      fontSize: 12,
      color: C.textDark,
      fontFamily: baseFontItalic,
      textAlign: 'center',
      lineHeight: 1.6,
      paddingHorizontal: 20,
    },
    
    // ── HIGHLIGHTS & ACTIVITIES ──
    gridContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 16,
    },
    pillCard: {
      backgroundColor: C.white,
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: C.seafoam,
      shadowColor: C.oceanBlue,
      shadowOpacity: 0.05,
      shadowRadius: 4,
    },
    pillText: {
      fontSize: 10,
      color: C.oceanBlue,
      fontFamily: baseFontBold,
      letterSpacing: 1,
    },
    
    // ── ROUTE / DESTINATIONS ──
    routeBox: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: C.sandyBeige,
      padding: 16,
      borderRadius: 4,
      marginBottom: 24,
    },
    routeText: {
      fontSize: 11,
      color: C.oceanBlue,
      fontFamily: baseFontBold,
      letterSpacing: 2,
      textTransform: 'uppercase',
    },
    routeArrow: {
      fontSize: 12,
      color: C.coral,
      marginHorizontal: 12,
    },
    
    // ── TIMELINE ──
    dayCard: {
      flexDirection: 'row',
      marginBottom: 20,
      pageBreakInside: 'avoid',
    },
    dayLeft: {
      width: 70,
      alignItems: 'flex-start',
    },
    dayLabel: {
      fontSize: 10,
      color: C.turquoise,
      fontFamily: baseFontBold,
      letterSpacing: 2,
      textTransform: 'uppercase',
    },
    dayNumber: {
      fontSize: 24,
      color: C.oceanBlue,
      fontFamily: headingFont,
      lineHeight: 1,
    },
    dayLine: {
      width: 1,
      flex: 1,
      backgroundColor: C.sandyBeige,
      marginLeft: 14,
      marginTop: 8,
    },
    dayRight: {
      flex: 1,
      paddingLeft: 16,
      borderLeftWidth: 1,
      borderLeftColor: C.seafoam,
    },
    dayTitle: {
      fontSize: 14,
      color: C.oceanBlue,
      fontFamily: headingFont,
      marginBottom: 8,
    },
    dayDesc: {
      fontSize: 10,
      color: C.textMuted,
      lineHeight: 1.6,
    },
    
    // ── HOTELS ──
    resortCard: {
      flexDirection: 'row',
      backgroundColor: C.white,
      borderBottomWidth: 2,
      borderBottomColor: C.turquoise,
      marginBottom: 16,
      padding: 16,
      pageBreakInside: 'avoid',
    },
    resortInfo: {
      flex: 1,
    },
    resortName: {
      fontSize: 16,
      color: C.oceanBlue,
      fontFamily: headingFont,
      marginBottom: 4,
    },
    resortDetails: {
      fontSize: 9,
      color: C.textMuted,
      marginBottom: 2,
      letterSpacing: 1,
    },
    resortNightsBox: {
      backgroundColor: C.sandyBeige,
      padding: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    resortNightsNum: {
      fontSize: 16,
      color: C.oceanBlue,
      fontFamily: headingFont,
    },
    resortNightsLabel: {
      fontSize: 8,
      color: C.oceanBlue,
      textTransform: 'uppercase',
    },
    
    // ── INCLUSIONS ──
    inExCard: {
      backgroundColor: C.white,
      padding: 20,
      borderWidth: 1,
      borderColor: C.sandyBeige,
      pageBreakInside: 'avoid',
    },
    inExRow: {
      flexDirection: 'row',
      gap: 20,
    },
    inExCol: {
      flex: 1,
    },
    inExTitle: {
      fontSize: 12,
      fontFamily: headingFont,
      color: C.oceanBlue,
      marginBottom: 12,
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    inExItem: {
      flexDirection: 'row',
      marginBottom: 8,
      gap: 8,
    },
    inExBullet: {
      fontSize: 12,
      color: C.turquoise,
    },
    inExText: {
      fontSize: 9,
      color: C.textDark,
      lineHeight: 1.4,
      flex: 1,
    },
    
    // ── PRICING ──
    pricingBox: {
      backgroundColor: C.oceanBlue,
      padding: 0,
      borderRadius: 4,
      overflow: 'hidden',
      pageBreakInside: 'avoid',
    },
    pricingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255,255,255,0.15)',
    },
    pricingRowLabel: {
      fontSize: 10,
      color: C.sandyBeige,
      fontFamily: baseFont,
      letterSpacing: 1,
      textTransform: 'uppercase',
    },
    pricingRowValue: {
      fontSize: 11,
      color: C.white,
      fontFamily: headingFont,
    },
    pricingTotalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 16,
      paddingHorizontal: 24,
      backgroundColor: 'rgba(0,0,0,0.2)',
    },
    pricingLabel: {
      fontSize: 12,
      color: C.sandyBeige,
      fontFamily: headingFontItalic,
      marginBottom: 4,
    },
    pricingValue: {
      fontSize: 24,
      color: C.white,
      fontFamily: headingFont,
    },
    pricingSubtext: {
      fontSize: 8,
      color: C.seafoam,
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    
    // ── INFO TEXT CARD ──
    infoCard: {
      backgroundColor: C.sandyBeige,
      padding: 20,
      borderRadius: 2,
    },
    infoText: {
      fontSize: 10,
      color: C.textDark,
      lineHeight: 1.6,
    }
  })
}

// ─── HELPERS ──────────────────────────────────────────────────
const fmtDate = (d: string) => {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

const fmtCurrency = (currency: string, amount: number) => {
  const symbol = currency === 'INR' ? 'Rs. ' : (currency === 'USD' ? '$' : currency + ' ')
  return `${symbol}${Number(amount).toLocaleString('en-IN')}`
}


const SectionHeader = ({ title, S }: { title: string, S: any }) => (
  <View style={S.sectionTitleBox}>
    <Text style={S.sectionTitle}>{title}</Text>
    <View style={S.sectionTitleLine} />
  </View>
)

// ─── MAIN COMPONENT ──────────────────────────────────────────
export function BeachTemplate({ quote, fontKey, origin }: { quote: any, fontKey?: string, origin?: string }) {
  const isServer = typeof window === 'undefined'
  const getAsset = (path: string) => isServer && origin ? `${origin}${path}` : path
  const S = createStyles(fontKey || 'default')

  const { customerDetails, tripDetails, travellers, pricing, services, itinerary, editableItinerary } = quote
  const totalTravellers = travellers.adults + travellers.children + travellers.infants
  
  const heroBlock = editableItinerary?.blocks?.find((b: any) => b.type === 'HeroBanner')
  const heroImage = heroBlock?.data?.heroImage || "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?q=80&w=1200&auto=format&fit=crop"
  const heading = heroBlock?.data?.heading || `${tripDetails.destination} Escape`
  const subtitle = heroBlock?.data?.subtitle || "Experience coastal luxury and tropical serenity."

  return (
    <Document title={`Coastal Escape — ${customerDetails.name}`}>
      <Page size="A4" style={S.page} wrap={true}>
        <PremiumWatermark getAsset={getAsset} tintColor={C.oceanBlue} opacity={0.08} />
        
        <PremiumFooter 
          quote={quote} 
          getAsset={getAsset}
          themeColors={{
            borderColor: C.seafoam,
            backgroundColor: C.softWhite,
            primaryTextColor: C.oceanBlue,
            secondaryTextColor: C.textMuted,
            dividerColor: C.seafoam,
            bottomBarTextColor: C.textDark,
            bottomBarDividerColor: C.seafoam
          }}
          layout={{ bottom: 24, left: 48, right: 48 }}
        />

        <View style={S.coverPage} wrap={false}>
          <Image src={heroImage} style={S.coverImage} />
          <View style={S.coverOverlay} />
          <View style={S.coverContent}>
            <View style={S.coverFrame}>
              <Text style={S.coverTagline}>{subtitle}</Text>
              <Text style={S.coverTitle}>{heading}</Text>
              <View style={S.coverDivider} />
              <Text style={S.coverDetails}>{tripDetails.destination}</Text>
            </View>
          </View>
        </View>

        <View style={S.pageInner}>
          
          {/* Details Bar */}
          <View style={S.detailsBar}>
            <View style={S.detailsItem}>
              <Text style={S.detailsLabel}>DURATION</Text>
              <Text style={S.detailsValue}>{tripDetails.totalNights}N / {tripDetails.totalDays}D</Text>
            </View>
            <View style={S.detailsItem}>
              <Text style={S.detailsLabel}>TRAVEL DATES</Text>
              <Text style={S.detailsValue}>{fmtDate(tripDetails.startDate) || '—'}</Text>
            </View>
            <View style={S.detailsItem}>
              <Text style={S.detailsLabel}>TRAVELERS</Text>
              <Text style={S.detailsValue}>{totalTravellers} Pax</Text>
            </View>
          </View>
          
          {/* Welcome Intro */}
          <View style={S.section} wrap={false}>
            <SectionHeader title="Welcome To Paradise" S={S} />
            <Text style={S.introText}>
              {editableItinerary?.customNotes || "Leave the ordinary behind and immerse yourself in crystal-clear waters, pristine beaches, breathtaking sunsets, and unforgettable coastal experiences crafted specifically for you."}
            </Text>
          </View>

          {/* Route Flow */}
          <View style={[S.routeBox, { marginBottom: 24 }]} wrap={false}>
             <Text style={S.routeText}>YOUR JOURNEY</Text>
             <Text style={S.routeArrow}>→</Text>
             <Text style={S.routeText}>{tripDetails.destination}</Text>
          </View>

          {/* Coastal Highlights */}
          {editableItinerary?.beachHighlights && (
            <View style={S.section} wrap={false}>
              <SectionHeader title="Coastal Highlights" S={S} />
              <View style={S.gridContainer}>
                {editableItinerary.beachHighlights.split(',').map((h: string, i: number) => h.trim() && (
                  <View key={i} style={S.pillCard}>
                    <Text style={S.pillText}>{h.trim()}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Experiences & Activities */}
          {editableItinerary?.beachActivities && (
            <View style={S.section} wrap={false}>
              <SectionHeader title="Experiences" S={S} />
              <View style={S.infoCard}>
                 <Text style={S.infoText}>{editableItinerary.beachActivities}</Text>
              </View>
            </View>
          )}

          {/* Itinerary */}
          {itinerary?.days?.length > 0 && (
            <View style={S.section}>
              {itinerary.days.map((day: any, i: number) => {
                const dayContent = (
                  <View key={day.id || i} style={S.dayCard}>
                    <View style={S.dayLeft}>
                      <Text style={S.dayLabel}>DAY</Text>
                      <Text style={S.dayNumber}>{day.dayNumber}</Text>
                    </View>
                    <View style={S.dayRight}>
                      <Text style={S.dayTitle}>{day.title}</Text>
                      <Text style={S.dayDesc}>{day.description}</Text>
                    </View>
                  </View>
                );

                if (i === 0) {
                  return (
                    <View key="first-day" wrap={false}>
                      <SectionHeader title="Daily Escape" S={S} />
                      {dayContent}
                    </View>
                  );
                }
                return dayContent;
              })}
            </View>
          )}

          {/* Resorts */}
          {services?.hotels?.length > 0 && (
            <View style={S.section}>
              {services.hotels.map((h: any, i: number) => {
                const resortContent = (
                  <View key={h.id} style={S.resortCard}>
                    <View style={S.resortInfo}>
                      <Text style={S.resortName}>{h.name}</Text>
                      <Text style={S.resortDetails}>{h.city} • {h.stars}</Text>
                      <Text style={S.resortDetails}>Room: {h.roomType}</Text>
                      <Text style={S.resortDetails}>Plan: {h.mealPlan}</Text>
                    </View>
                    <View style={S.resortNightsBox}>
                      <Text style={S.resortNightsNum}>{h.stayNights?.length || 0}</Text>
                      <Text style={S.resortNightsLabel}>NIGHTS</Text>
                    </View>
                  </View>
                );

                if (i === 0) {
                  return (
                    <View key="first-resort" wrap={false}>
                      <SectionHeader title="Resort Collection" S={S} />
                      {resortContent}
                    </View>
                  );
                }
                return resortContent;
              })}
            </View>
          )}

          {/* Inclusions */}
          {(itinerary?.inclusions?.length > 0 || itinerary?.exclusions?.length > 0) && (
            <View style={S.section} wrap={false}>
              <SectionHeader title="Package Details" S={S} />
              <View style={S.inExCard}>
                <View style={S.inExRow}>
                  <View style={S.inExCol}>
                    <Text style={S.inExTitle}>Included</Text>
                    {itinerary.inclusions.map((inc: string, i: number) => (
                      <View key={i} style={S.inExItem}>
                        <Text style={S.inExBullet}>•</Text>
                        <Text style={S.inExText}>{inc}</Text>
                      </View>
                    ))}
                  </View>
                  <View style={S.inExCol}>
                    <Text style={S.inExTitle}>Not Included</Text>
                    {itinerary.exclusions.map((exc: string, i: number) => (
                      <View key={i} style={S.inExItem}>
                        <Text style={[S.inExBullet, { color: C.coral }]}>-</Text>
                        <Text style={S.inExText}>{exc}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Travel Tips */}
          {editableItinerary?.travelTips && (
            <View style={S.section} wrap={false}>
              <SectionHeader title="Essential Information" S={S} />
              <View style={S.infoCard}>
                <Text style={S.infoText}>{editableItinerary.travelTips}</Text>
              </View>
            </View>
          )}

          <View style={S.section} wrap={false}>
            <SectionHeader title="Investment" S={S} />
            <View style={S.pricingBox}>
              {(() => {
                const totalHotelInclusions = services?.hotelInclusions?.reduce((sum: number, inc: any) => sum + (inc.totalPrice || 0), 0) || 0;
                const hotelTotal = pricing?.totals?.hotel || 0;
                const roomTotal = hotelTotal - totalHotelInclusions;
                
                const rows = [];
                if (roomTotal > 0) {
                  rows.push(
                    <View key="hotel-rooms" style={S.pricingRow}>
                      <Text style={S.pricingRowLabel}>Accommodation (Rooms)</Text>
                      <Text style={S.pricingRowValue}>{fmtCurrency(pricing?.currency || 'INR', roomTotal)}</Text>
                    </View>
                  );
                }

                services?.hotelInclusions?.forEach((inc: any, i: number) => {
                  if (inc.totalPrice > 0) {
                    rows.push(
                      <View key={`hi-${i}`} style={S.pricingRow}>
                        <Text style={S.pricingRowLabel}>{inc.service}</Text>
                        <Text style={S.pricingRowValue}>{fmtCurrency(pricing?.currency || 'INR', inc.totalPrice)}</Text>
                      </View>
                    );
                  }
                });

                services?.transports?.forEach((t: any, i: number) => {
                  const p = t.pricing?.reduce((acc: number, pr: any) => acc + (pr.totalPrice ?? (pr.given * pr.qty)), 0) || 0;
                  if (p > 0) {
                    rows.push(
                      <View key={`t-${i}`} style={S.pricingRow}>
                        <Text style={S.pricingRowLabel}>{t.serviceLocations || 'Cab Service'} {t.serviceType ? `(${t.serviceType})` : ''}</Text>
                        <Text style={S.pricingRowValue}>{fmtCurrency(pricing?.currency || 'INR', p)}</Text>
                      </View>
                    );
                  }
                });

                services?.extraTransports?.forEach((ext: any, i: number) => {
                  if ((ext.totalPrice || 0) > 0) {
                    rows.push(
                      <View key={`et-${i}`} style={S.pricingRow}>
                        <Text style={S.pricingRowLabel}>{ext.service || 'Extra Transport'}</Text>
                        <Text style={S.pricingRowValue}>{fmtCurrency(pricing?.currency || 'INR', ext.totalPrice)}</Text>
                      </View>
                    );
                  }
                });

                services?.flights?.forEach((f: any, i: number) => {
                  const p = f.pricing?.totalPrice ?? f.costPrice ?? 0;
                  if (p > 0) {
                    rows.push(
                      <View key={`f-${i}`} style={S.pricingRow}>
                        <Text style={S.pricingRowLabel}>Flight: {f.segments?.[0]?.title || 'Route'}</Text>
                        <Text style={S.pricingRowValue}>{fmtCurrency(pricing?.currency || 'INR', p)}</Text>
                      </View>
                    );
                  }
                });

                services?.extras?.forEach((e: any, i: number) => {
                  const p = e.pricing?.totalPrice ?? e.totalPrice ?? 0;
                  if (p > 0) {
                    rows.push(
                      <View key={`ex-${i}`} style={S.pricingRow}>
                        <Text style={S.pricingRowLabel}>{e.serviceName || 'Extra Service'}</Text>
                        <Text style={S.pricingRowValue}>{fmtCurrency(pricing?.currency || 'INR', p)}</Text>
                      </View>
                    );
                  }
                });

                return rows;
              })()}
              <View style={S.pricingRow}>
                <Text style={S.pricingRowLabel}>GST ({pricing?.gstPercent || 0}%)</Text>
                <Text style={S.pricingRowValue}>Included</Text>
              </View>
              <View style={S.pricingTotalRow}>
                <View>
                  <Text style={S.pricingLabel}>TOTAL PACKAGE PRICE</Text>
                  <Text style={S.pricingSubtext}>Inclusive of all taxes</Text>
                </View>
                <Text style={S.pricingValue}>{fmtCurrency(pricing.currency, pricing.totals.sellingPrice)}</Text>
              </View>
            </View>
          </View>

        </View>
      </Page>
    </Document>
  )
}
