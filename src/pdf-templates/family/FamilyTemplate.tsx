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
  navy:       '#1B365D',   // soft navy — headings & borders
  skyBlue:    '#5B92E5',   // sky blue — accents
  warmWhite:  '#FAFAFA',   // page background
  teal:       '#4B9E9E',   // soft teal — secondary accents
  sand:       '#F5F2EC',   // light sand — card backgrounds
  gold:       '#D4AF37',   // gentle gold — highlights
  charcoal:   '#333333',   // body text
  grey:       '#666666',   // secondary text
  white:      '#FFFFFF',
}

const createStyles = (fontKey: string) => {
  const baseFont = fontKey === 'serif' ? 'Times-Roman' : fontKey === 'courier' ? 'Courier' : 'Helvetica';
  const baseFontBold = fontKey === 'serif' ? 'Times-Bold' : fontKey === 'courier' ? 'Courier-Bold' : 'Helvetica-Bold';
  const baseFontItalic = fontKey === 'serif' ? 'Times-Italic' : fontKey === 'courier' ? 'Courier-Oblique' : 'Helvetica-Oblique';
  
  return StyleSheet.create({
    page: {
      backgroundColor: C.warmWhite,
      fontFamily: baseFont,
      paddingTop: 48,
      paddingBottom: 80,
      paddingHorizontal: 48,
    },
    
    coverPage: {
      height: 380,
      marginTop: -48,
      marginHorizontal: -48,
      marginBottom: 24,
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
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
      backgroundColor: '#000',
      opacity: 0.35,
    },
    coverTagline: {
      fontSize: 14,
      color: C.skyBlue,
      fontFamily: baseFontBold,
      textTransform: 'uppercase',
      letterSpacing: 2,
      marginBottom: 10,
      textAlign: 'center',
    },
    coverTitle: {
      fontSize: 28,
      color: C.white,
      fontFamily: baseFontBold,
      textAlign: 'center',
      marginBottom: 20,
    },
    detailsBar: {
      flexDirection: 'row', 
      justifyContent: 'center', 
      gap: 30, 
      marginBottom: 30, 
      borderTopWidth: 1, 
      borderBottomWidth: 1, 
      borderColor: C.skyBlue, 
      paddingVertical: 12,
    },
    detailsItem: {
      alignItems: 'center',
    },
    detailsLabel: {
      fontSize: 8,
      color: C.grey,
      textTransform: 'uppercase',
      letterSpacing: 1.5,
      marginBottom: 4,
    },
    detailsValue: {
      fontSize: 12,
      color: C.navy,
      fontFamily: baseFontBold,
    },
    
    // ── PAGE LAYOUT ──
    pageInner: {
      paddingHorizontal: 0,
    },
    pageBorderTop: {
      position: 'absolute',
      top: 0, left: 0, right: 0,
      height: 8,
      backgroundColor: C.skyBlue,
    },
    
    // ── SECTIONS ──
    sectionContainer: {
      marginBottom: 32,
    },
    sectionTitle: {
      fontSize: 22,
      color: C.navy,
      fontFamily: baseFontBold,
      marginBottom: 6,
    },
    sectionSubtitle: {
      fontSize: 10,
      color: C.teal,
      fontFamily: baseFontBold,
      textTransform: 'uppercase',
      letterSpacing: 1.5,
      marginBottom: 16,
    },
    introText: {
      fontSize: 11,
      color: C.charcoal,
      lineHeight: 1.6,
      marginBottom: 10,
    },
    
    // ── GLANCE CARDS ──
    glanceGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    glanceCard: {
      width: '31%',
      backgroundColor: C.sand,
      padding: 12,
      borderRadius: 8,
      borderLeftWidth: 4,
      borderLeftColor: C.skyBlue,
    },
    glanceLabel: {
      fontSize: 8,
      color: C.grey,
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 4,
    },
    glanceValue: {
      fontSize: 12,
      color: C.navy,
      fontFamily: baseFontBold,
    },
    
    // ── HIGHLIGHTS & TIPS ──
    textCard: {
      backgroundColor: C.white,
      borderWidth: 1,
      borderColor: C.sand,
      borderRadius: 8,
      padding: 16,
      shadowColor: '#000',
      shadowOpacity: 0.05,
      shadowRadius: 4,
    },
    
    // ── TIMELINE ──
    dayCard: {
      flexDirection: 'row',
      marginBottom: 16,
      backgroundColor: C.white,
      borderRadius: 8,
      padding: 16,
      borderWidth: 1,
      borderColor: '#EAEAEA',
      pageBreakInside: 'avoid',
    },
    dayLeft: {
      width: 50,
      alignItems: 'center',
      borderRightWidth: 1,
      borderRightColor: '#EAEAEA',
      paddingRight: 12,
      marginRight: 12,
    },
    dayCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: C.skyBlue,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dayNumText: {
      fontSize: 14,
      color: C.white,
      fontFamily: baseFontBold,
    },
    dayRight: {
      flex: 1,
    },
    dayTitle: {
      fontSize: 14,
      color: C.navy,
      fontFamily: baseFontBold,
      marginBottom: 6,
    },
    dayDesc: {
      fontSize: 10,
      color: C.charcoal,
      lineHeight: 1.5,
    },
    
    // ── HOTELS ──
    hotelCard: {
      backgroundColor: C.sand,
      borderRadius: 8,
      padding: 16,
      marginBottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
      pageBreakInside: 'avoid',
    },
    hotelInfo: {
      flex: 1,
    },
    hotelName: {
      fontSize: 14,
      color: C.navy,
      fontFamily: baseFontBold,
      marginBottom: 2,
    },
    hotelCity: {
      fontSize: 10,
      color: C.grey,
      marginBottom: 8,
    },
    hotelTags: {
      flexDirection: 'row',
      gap: 8,
    },
    hotelTag: {
      backgroundColor: C.white,
      paddingVertical: 4,
      paddingHorizontal: 8,
      borderRadius: 4,
      fontSize: 8,
      color: C.navy,
      fontFamily: baseFontBold,
    },
    hotelNights: {
      alignItems: 'flex-end',
    },
    hotelNightsBox: {
      backgroundColor: C.teal,
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 6,
      alignItems: 'center',
    },
    hotelNightsNum: {
      fontSize: 14,
      color: C.white,
      fontFamily: baseFontBold,
    },
    hotelNightsLabel: {
      fontSize: 8,
      color: C.white,
    },
    
    // ── INCLUSIONS ──
    inExGrid: {
      flexDirection: 'row',
      gap: 16,
    },
    inExCol: {
      flex: 1,
      backgroundColor: C.sand,
      padding: 16,
      borderRadius: 8,
    },
    inExTitle: {
      fontSize: 12,
      fontFamily: baseFontBold,
      color: C.navy,
      marginBottom: 12,
    },
    inExItem: {
      flexDirection: 'row',
      marginBottom: 6,
      gap: 6,
    },
    inExBullet: {
      fontSize: 10,
      color: C.teal,
    },
    inExText: {
      fontSize: 9,
      color: C.charcoal,
      lineHeight: 1.4,
      flex: 1,
    },
    
    // ── PRICING ──
    pricingBox: {
      backgroundColor: C.navy,
      padding: 0,
      borderRadius: 8,
      overflow: 'hidden',
      pageBreakInside: 'avoid',
    },
    pricingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    pricingRowLabel: {
      fontSize: 10,
      color: C.skyBlue,
      fontFamily: baseFont,
    },
    pricingRowValue: {
      fontSize: 11,
      color: C.white,
      fontFamily: baseFontBold,
    },
    pricingTotalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 16,
      paddingHorizontal: 20,
      backgroundColor: 'rgba(0,0,0,0.2)',
    },
    pricingTotalLabel: {
      fontSize: 14,
      color: C.gold,
      fontFamily: baseFontBold,
    },
    pricingTotalValue: {
      fontSize: 16,
      color: C.white,
      fontFamily: baseFontBold,
    },
    
    // ── TRUST SECTION ──
    trustGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    trustCard: {
      width: '48%',
      backgroundColor: C.white,
      borderWidth: 1,
      borderColor: C.sand,
      padding: 12,
      borderRadius: 6,
    },
    trustTitle: {
      fontSize: 10,
      color: C.navy,
      fontFamily: baseFontBold,
      marginBottom: 4,
    },
    trustDesc: {
      fontSize: 8,
      color: C.grey,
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
export function FamilyTemplate({ quote, fontKey, origin }: { quote: any, fontKey?: string, origin?: string }) {
  const isServer = typeof window === 'undefined'
  const getAsset = (path: string) => isServer && origin ? `${origin}${path}` : path
  const S = createStyles(fontKey || 'default')

  const { customerDetails, tripDetails, travellers, pricing, services, itinerary, editableItinerary } = quote
  const totalTravellers = travellers.adults + travellers.children + travellers.infants
  
  const heroBlock = editableItinerary?.blocks?.find((b: any) => b.type === 'HeroBanner')
  
  const heroImage = heroBlock?.data?.heroImage || "https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?q=80&w=1200&auto=format&fit=crop"
  const heading = heroBlock?.data?.heading || `${tripDetails.destination} Family Vacation`
  const subtitle = heroBlock?.data?.subtitle || "Stress-free planning, unforgettable memories"

  return (
    <Document title={`Family Vacation — ${customerDetails.name}`}>
      <Page size="A4" style={S.page} wrap={true}>
        <View style={S.pageBorderTop} fixed />
        <PremiumWatermark getAsset={getAsset} tintColor={C.navy} opacity={0.08} />
        
        <PremiumFooter 
          quote={quote} 
          getAsset={getAsset}
          themeColors={{
            borderColor: C.skyBlue,
            backgroundColor: C.white,
            primaryTextColor: C.navy,
            secondaryTextColor: C.grey,
            dividerColor: C.skyBlue,
            bottomBarTextColor: C.charcoal,
            bottomBarDividerColor: C.skyBlue
          }}
          layout={{ bottom: 24, left: 48, right: 48 }}
        />

        <View style={S.coverPage} wrap={false}>
          <Image src={heroImage} style={S.coverImage} />
          <View style={S.coverOverlay} />
          <Text style={S.coverTagline}>{subtitle}</Text>
          <Text style={S.coverTitle}>{heading}</Text>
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
              <Text style={S.detailsValue}>{totalTravellers} Family Members</Text>
            </View>
          </View>
          {/* Welcome & Overview */}
          <View style={S.sectionContainer}>
            <Text style={S.sectionSubtitle}>WELCOME TO YOUR HOLIDAY</Text>
            <Text style={S.sectionTitle}>Get Ready for Fun</Text>
            <Text style={S.introText}>
              {editableItinerary?.customNotes || "Create unforgettable memories together with a carefully planned family vacation filled with experiences, comfort, and adventure for every age group. We have taken care of every detail so you can focus on what matters most — spending quality time with your loved ones."}
            </Text>
            
            <View style={S.glanceGrid}>
              <View style={S.glanceCard}>
                <Text style={S.glanceLabel}>Destination</Text>
                <Text style={S.glanceValue}>{tripDetails.destination}</Text>
              </View>
              <View style={S.glanceCard}>
                <Text style={S.glanceLabel}>Accommodation</Text>
                <Text style={S.glanceValue}>{services?.hotels?.length || 0} Premium Hotels</Text>
              </View>
              <View style={S.glanceCard}>
                <Text style={S.glanceLabel}>Activities</Text>
                <Text style={S.glanceValue}>{itinerary?.days?.length || 0} Fun-filled Days</Text>
              </View>
            </View>
          </View>

          {/* Family Highlights */}
          {editableItinerary?.familyHighlights && (
            <View style={S.sectionContainer}>
              <Text style={S.sectionSubtitle}>TRIP HIGHLIGHTS</Text>
              <Text style={S.sectionTitle}>Family Experiences</Text>
              <View style={S.textCard}>
                <Text style={S.introText}>{editableItinerary.familyHighlights}</Text>
              </View>
            </View>
          )}

          {/* Itinerary */}
          {itinerary?.days?.length > 0 && (
            <View style={S.sectionContainer}>
              <Text style={S.sectionSubtitle}>DAILY SCHEDULE</Text>
              <Text style={S.sectionTitle}>Day-wise Itinerary</Text>
              {itinerary.days.map((day: any, i: number) => (
                <View key={day.id || i} style={S.dayCard}>
                  <View style={S.dayLeft}>
                    <Text style={{fontSize: 8, color: C.grey, marginBottom: 4}}>DAY</Text>
                    <View style={S.dayCircle}>
                      <Text style={S.dayNumText}>{day.dayNumber}</Text>
                    </View>
                  </View>
                  <View style={S.dayRight}>
                    <Text style={S.dayTitle}>{day.title}</Text>
                    <Text style={S.dayDesc}>{day.description}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Accommodation */}
          {services?.hotels?.length > 0 && (
            <View style={S.sectionContainer}>
              <Text style={S.sectionSubtitle}>YOUR COMFORT</Text>
              <Text style={S.sectionTitle}>Family-Friendly Stays</Text>
              {services.hotels.map((h: any) => (
                <View key={h.id} style={S.hotelCard}>
                  <View style={S.hotelInfo}>
                    <Text style={S.hotelName}>{h.name}</Text>
                    <Text style={S.hotelCity}>{h.city}</Text>
                    <View style={S.hotelTags}>
                      <Text style={S.hotelTag}>{h.stars} Category</Text>
                      <Text style={S.hotelTag}>{h.roomType}</Text>
                      <Text style={S.hotelTag}>{h.mealPlan}</Text>
                    </View>
                  </View>
                  <View style={S.hotelNights}>
                    <View style={S.hotelNightsBox}>
                      <Text style={S.hotelNightsNum}>{h.stayNights?.length || 0}</Text>
                      <Text style={S.hotelNightsLabel}>NIGHTS</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Inclusions & Exclusions */}
          {(itinerary?.inclusions?.length > 0 || itinerary?.exclusions?.length > 0) && (
            <View style={S.sectionContainer} wrap={false}>
              <Text style={S.sectionSubtitle}>WHAT TO EXPECT</Text>
              <Text style={S.sectionTitle}>Package Inclusions</Text>
              <View style={S.inExGrid}>
                <View style={S.inExCol}>
                  <Text style={S.inExTitle}>Included for the Family</Text>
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
                      <Text style={[S.inExBullet, { color: C.grey }]}>-</Text>
                      <Text style={S.inExText}>{exc}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* Travel Tips */}
          {editableItinerary?.travelTips && (
            <View style={S.sectionContainer} wrap={false}>
              <Text style={S.sectionSubtitle}>BE PREPARED</Text>
              <Text style={S.sectionTitle}>Family Travel Tips</Text>
              <View style={S.textCard}>
                <Text style={S.introText}>{editableItinerary.travelTips}</Text>
              </View>
            </View>
          )}

          <View style={S.sectionContainer} wrap={false}>
            <Text style={S.sectionSubtitle}>INVESTMENT</Text>
            <Text style={S.sectionTitle}>Package Pricing</Text>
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
                <Text style={S.pricingTotalLabel}>TOTAL (For {totalTravellers} Travelers)</Text>
                <Text style={S.pricingTotalValue}>{fmtCurrency(pricing.currency, pricing.totals.sellingPrice)}</Text>
              </View>
            </View>
          </View>
          
          {/* Trust Section */}
          <View style={S.sectionContainer} wrap={false}>
            <Text style={S.sectionSubtitle}>OUR PROMISE</Text>
            <Text style={S.sectionTitle}>Why Travel With Us?</Text>
            <View style={S.trustGrid}>
              <View style={S.trustCard}>
                <Text style={S.trustTitle}>Family-Friendly Planning</Text>
                <Text style={S.trustDesc}>Itineraries paced perfectly for children and adults alike.</Text>
              </View>
              <View style={S.trustCard}>
                <Text style={S.trustTitle}>24/7 Expert Support</Text>
                <Text style={S.trustDesc}>Local assistance available around the clock.</Text>
              </View>
              <View style={S.trustCard}>
                <Text style={S.trustTitle}>Trusted Partners</Text>
                <Text style={S.trustDesc}>Handpicked hotels and safe, reliable transportation.</Text>
              </View>
              <View style={S.trustCard}>
                <Text style={S.trustTitle}>Curated Experiences</Text>
                <Text style={S.trustDesc}>Activities selected to create lasting family memories.</Text>
              </View>
            </View>
          </View>

        </View>
      </Page>
    </Document>
  )
}
