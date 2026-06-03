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
  Link,
} from '@react-pdf/renderer'
import { PremiumFooter } from '../shared/PremiumFooter'
import { PremiumWatermark } from '../shared/PremiumWatermark'

// ─── COLOUR PALETTE ──────────────────────────────────────────
const C = {
  ivory:       '#FDFBF7',   // warm ivory — page background
  champagne:   '#F4EBD9',   // soft champagne — subtle backgrounds
  roseGold:    '#B76E79',   // primary accent
  roseGoldLight:'#D8A7AF',  // lighter accent
  charcoal:    '#333333',   // body text
  charcoalLight:'#555555',  // secondary text
  blush:       '#E8D5D5',   // muted blush highlights
  beige:       '#F8F3ED',   // luxury beige — cards
  white:       '#FFFFFF',
}

const createStyles = (fontKey: string) => {
  const baseFont = fontKey === 'serif' ? 'Times-Roman' : fontKey === 'courier' ? 'Courier' : 'Helvetica';
  const baseFontBold = fontKey === 'serif' ? 'Times-Bold' : fontKey === 'courier' ? 'Courier-Bold' : 'Helvetica-Bold';
  const baseFontItalic = fontKey === 'serif' ? 'Times-Italic' : fontKey === 'courier' ? 'Courier-Oblique' : 'Helvetica-Oblique';
  
  return StyleSheet.create({
    page: {
      backgroundColor: C.ivory,
      fontFamily: baseFont,
      paddingTop: 48,
      paddingBottom: 80,
      paddingHorizontal: 48,
    },
    
    // ── COVER ──
    coverPage: {
      height: 380,
      marginTop: -48,
      marginHorizontal: -48,
      marginBottom: 24,
      position: 'relative',
      overflow: 'hidden',
    },
    coverImage: {
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      objectFit: 'cover',
    },
    coverOverlay: {
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: '#000000',
      opacity: 0.35,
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
    coverBorder: {
      position: 'absolute',
      top: 24, left: 24, right: 24, bottom: 24,
      borderWidth: 1,
      borderColor: C.roseGold,
      opacity: 0.7,
    },
    coverTitle: {
      fontSize: 32,
      color: C.white,
      fontFamily: baseFontBold,
      textAlign: 'center',
      letterSpacing: 4,
      marginBottom: 12,
      textTransform: 'uppercase',
    },
    coverSubtitle: {
      fontSize: 14,
      color: C.champagne,
      fontFamily: baseFontItalic,
      textAlign: 'center',
      letterSpacing: 3,
      marginBottom: 32,
    },
    detailsBar: {
      flexDirection: 'row', 
      justifyContent: 'center', 
      gap: 30, 
      marginBottom: 30, 
      borderTopWidth: 1, 
      borderBottomWidth: 1, 
      borderColor: C.roseGoldLight, 
      paddingVertical: 12,
    },
    detailsItem: {
      alignItems: 'center',
    },
    detailsLabel: {
      fontSize: 8,
      color: C.charcoalLight,
      textTransform: 'uppercase',
      letterSpacing: 1.5,
      marginBottom: 4,
    },
    detailsValue: {
      fontSize: 12,
      color: C.charcoal,
      fontFamily: baseFontBold,
    },
    
    // ── PAGE LAYOUT ──
    pageInner: {
      paddingHorizontal: 0,
    },
    pageBorder: {
      position: 'absolute',
      top: 16, left: 16, right: 16, bottom: 16,
      borderWidth: 0.5,
      borderColor: C.roseGoldLight,
    },
    
    // ── SECTIONS ──
    sectionTitle: {
      fontSize: 20,
      color: C.roseGold,
      fontFamily: baseFontBold,
      textAlign: 'center',
      letterSpacing: 3,
      textTransform: 'uppercase',
      marginBottom: 8,
    },
    sectionDivider: {
      alignSelf: 'stretch',
      height: 1,
      backgroundColor: C.roseGoldLight,
      marginBottom: 24,
    },
    introText: {
      fontSize: 11,
      color: C.charcoal,
      fontFamily: baseFontItalic,
      textAlign: 'center',
      lineHeight: 1.8,
      paddingHorizontal: 20,
      marginBottom: 32,
    },
    
    // ── TIMELINE ──
    dayCard: {
      marginBottom: 20,
      flexDirection: 'row',
      pageBreakInside: 'avoid',
    },
    dayLeft: {
      width: 60,
      alignItems: 'center',
    },
    dayCircle: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: C.champagne,
      borderWidth: 1,
      borderColor: C.roseGold,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dayNumText: {
      fontSize: 12,
      color: C.roseGold,
      fontFamily: baseFontBold,
    },
    dayLine: {
      flex: 1,
      width: 1,
      backgroundColor: C.roseGoldLight,
      marginTop: 4,
    },
    dayRight: {
      flex: 1,
      paddingLeft: 12,
      paddingTop: 4,
    },
    dayTitle: {
      fontSize: 13,
      color: C.charcoal,
      fontFamily: baseFontBold,
      marginBottom: 6,
      letterSpacing: 1,
    },
    dayDesc: {
      fontSize: 9,
      color: C.charcoalLight,
      lineHeight: 1.6,
    },
    
    // ── HOTELS ──
    hotelGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
      justifyContent: 'space-between',
    },
    hotelCard: {
      width: '48%',
      backgroundColor: C.beige,
      borderRadius: 4,
      padding: 16,
      marginBottom: 16,
      pageBreakInside: 'avoid',
      borderTopWidth: 3,
      borderTopColor: C.roseGold,
    },
    hotelName: {
      fontSize: 14,
      color: C.roseGold,
      fontFamily: baseFontBold,
      marginBottom: 4,
    },
    hotelCity: {
      fontSize: 10,
      color: C.charcoalLight,
      marginBottom: 12,
      letterSpacing: 1,
    },
    hotelDetailsBox: {
      backgroundColor: C.white,
      padding: 8,
      borderRadius: 2,
    },
    hotelDetailText: {
      fontSize: 8,
      color: C.charcoal,
      marginBottom: 2,
    },
    
    // ── PRICING ──
    pricingBox: {
      backgroundColor: C.beige,
      borderWidth: 1,
      borderColor: C.roseGoldLight,
      padding: 0,
      borderRadius: 4,
      overflow: 'hidden',
      pageBreakInside: 'avoid',
    },
    pricingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderBottomWidth: 0.5,
      borderBottomColor: C.blush,
    },
    pricingRowLabel: {
      fontSize: 10,
      color: C.charcoalLight,
    },
    pricingRowValue: {
      fontSize: 11,
      color: C.charcoal,
      fontFamily: baseFontBold,
    },
    pricingTotalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 16,
      paddingHorizontal: 20,
      borderTopWidth: 2,
      borderTopColor: C.roseGold,
      backgroundColor: C.white,
    },
    pricingTotalLabel: {
      fontSize: 12,
      color: C.roseGold,
      fontFamily: baseFontBold,
      letterSpacing: 1,
    },
    pricingTotalValue: {
      fontSize: 14,
      color: C.roseGold,
      fontFamily: baseFontBold,
    },
    
    // ── INCLUSIONS ──
    inExGrid: {
      flexDirection: 'row',
      gap: 20,
    },
    inExCol: {
      flex: 1,
      backgroundColor: C.white,
      padding: 16,
      borderWidth: 1,
      borderColor: C.champagne,
      borderRadius: 4,
    },
    inExTitle: {
      fontSize: 10,
      fontFamily: baseFontBold,
      color: C.roseGold,
      letterSpacing: 1,
      marginBottom: 10,
      textAlign: 'center',
    },
    inExItem: {
      flexDirection: 'row',
      marginBottom: 6,
      gap: 6,
    },
    inExBullet: {
      fontSize: 10,
      color: C.roseGold,
    },
    inExText: {
      fontSize: 8,
      color: C.charcoalLight,
      lineHeight: 1.4,
      flex: 1,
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

// ─── MAIN COMPONENT ──────────────────────────────────────────
export function HoneymoonTemplate({ quote, fontKey, origin }: { quote: any, fontKey?: string, origin?: string }) {
  const isServer = typeof window === 'undefined'
  const getAsset = (path: string) => isServer && origin ? `${origin}${path}` : path
  const S = createStyles(fontKey || 'default')

  const { customerDetails, tripDetails, travellers, pricing, services, itinerary } = quote
  const heroBlock = quote.editableItinerary?.blocks?.find((b: any) => b.type === 'HeroBanner')
  
  const heroImage = heroBlock?.data?.heroImage || "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?q=80&w=1200&auto=format&fit=crop"
  const heading = heroBlock?.data?.heading || `${tripDetails.destination}\nROMANTIC ESCAPE`
  const subtitle = heroBlock?.data?.subtitle || "~ A Journey of Love and Luxury ~"

  return (
    <Document title={`Honeymoon Itinerary — ${customerDetails.name}`}>
      <Page size="A4" style={S.page} wrap={true}>
        <View style={S.pageBorder} fixed />
        <PremiumWatermark getAsset={getAsset} tintColor={C.roseGold} opacity={0.08} />
        
        <PremiumFooter 
          quote={quote} 
          getAsset={getAsset}
          themeColors={{
            borderColor: C.roseGoldLight,
            backgroundColor: C.beige,
            primaryTextColor: C.roseGold,
            secondaryTextColor: C.charcoalLight,
            dividerColor: C.roseGoldLight,
            bottomBarTextColor: C.charcoal,
            bottomBarDividerColor: C.roseGoldLight
          }}
          layout={{ bottom: 24, left: 48, right: 48 }}
        />

        <View style={S.coverPage} wrap={false}>
          <Image src={heroImage} style={S.coverImage} />
          <View style={S.coverOverlay} />
          <View style={S.coverBorder} />
          <View style={S.coverContent}>
            <Text style={S.coverTitle}>{heading}</Text>
            <Text style={S.coverSubtitle}>{subtitle}</Text>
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
          </View>
          {/* Intro */}
          <View wrap={false}>
            <Text style={S.sectionTitle}>Your Romantic Escape</Text>
            <View style={S.sectionDivider} />
            <Text style={S.introText}>
              {quote.editableItinerary?.customNotes || "Celebrate your journey together with a carefully curated honeymoon experience through breathtaking destinations, luxurious stays, and unforgettable moments crafted exclusively for you."}
            </Text>
          </View>

          {/* Hotels */}
          {services?.hotels?.length > 0 && (
            <View style={{ marginBottom: 24 }} wrap={false}>
              <Text style={S.sectionTitle}>Luxury Stays</Text>
              <View style={S.sectionDivider} />
              <View style={S.hotelGrid}>
                {services.hotels.map((h: any) => (
                  <View key={h.id} style={S.hotelCard} wrap={false}>
                    <Text style={S.hotelName}>{h.name}</Text>
                    <Text style={S.hotelCity}>{h.city}</Text>
                    <View style={S.hotelDetailsBox}>
                      <Text style={S.hotelDetailText}>Category: {h.stars}</Text>
                      <Text style={S.hotelDetailText}>Room: {h.roomType}</Text>
                      <Text style={S.hotelDetailText}>Meal Plan: {h.mealPlan}</Text>
                      <Text style={S.hotelDetailText}>Duration: {h.stayNights?.length || 0} Nights</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Itinerary */}
          {itinerary?.days?.length > 0 && (
            <View style={{ marginBottom: 24 }}>
              {itinerary.days.map((day: any, i: number) => {
                const dayContent = (
                  <View key={day.id || i} style={S.dayCard}>
                    <View style={S.dayLeft}>
                      <View style={S.dayCircle}>
                        <Text style={S.dayNumText}>{day.dayNumber}</Text>
                      </View>
                      {i !== itinerary.days.length - 1 && <View style={S.dayLine} />}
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
                      <Text style={S.sectionTitle}>The Journey</Text>
                      <View style={S.sectionDivider} />
                      {dayContent}
                    </View>
                  );
                }
                return dayContent;
              })}
            </View>
          )}

          {/* Inclusions & Exclusions */}
          {(itinerary?.inclusions?.length > 0 || itinerary?.exclusions?.length > 0) && (
            <View style={{ marginBottom: 32 }} wrap={false}>
              <Text style={S.sectionTitle}>Package Details</Text>
              <View style={S.sectionDivider} />
              <View style={S.inExGrid}>
                <View style={S.inExCol}>
                  <Text style={S.inExTitle}>EXPERIENCES INCLUDED</Text>
                  {itinerary.inclusions.map((inc: string, i: number) => (
                    <View key={i} style={S.inExItem}>
                      <Text style={S.inExBullet}>•</Text>
                      <Text style={S.inExText}>{inc}</Text>
                    </View>
                  ))}
                </View>
                <View style={S.inExCol}>
                  <Text style={S.inExTitle}>NOT INCLUDED</Text>
                  {itinerary.exclusions.map((exc: string, i: number) => (
                    <View key={i} style={S.inExItem}>
                      <Text style={[S.inExBullet, { color: C.charcoalLight }]}>-</Text>
                      <Text style={S.inExText}>{exc}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* Pricing */}
          <View style={{ marginBottom: 24 }} wrap={false}>
            <Text style={S.sectionTitle}>Package Investment</Text>
            <View style={S.sectionDivider} />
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
                <Text style={S.pricingTotalLabel}>TOTAL INVESTMENT</Text>
                <Text style={S.pricingTotalValue}>{fmtCurrency(pricing.currency, pricing.totals.sellingPrice)}</Text>
              </View>
            </View>
          </View>

        </View>
      </Page>
    </Document>
  )
}
