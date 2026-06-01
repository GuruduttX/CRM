import React from 'react'
import { View, Text, Image, Link, StyleSheet } from '@react-pdf/renderer'

interface PremiumFooterProps {
  quote: any;
  getAsset: (p: string) => string;
  baseFontBold?: string;
  themeColors?: {
    borderColor?: string;
    backgroundColor?: string;
    primaryTextColor?: string;
    secondaryTextColor?: string;
    dividerColor?: string;
    bottomBarTextColor?: string;
    bottomBarDividerColor?: string;
  };
  layout?: {
    bottom?: number;
    left?: number;
    right?: number;
  };
}

export const PremiumFooter = ({ 
  quote, 
  getAsset, 
  baseFontBold = 'Helvetica-Bold',
  themeColors = {},
  layout = {}
}: PremiumFooterProps) => {
  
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

  const S = StyleSheet.create({
    footerWrapper: {
      position: 'absolute',
      bottom: layout.bottom ?? 12,
      left: layout.left ?? 18,
      right: layout.right ?? 18,
    },
    footerBox: {
      borderWidth: 1,
      borderColor: themeColors.borderColor || '#D4AF37',
      backgroundColor: themeColors.backgroundColor || '#FEFBF4',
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
      backgroundColor: themeColors.dividerColor || '#D4AF37',
      opacity: 0.5,
    },
    footerTextSm: {
      fontSize: 7,
      color: themeColors.secondaryTextColor || '#666666',
      marginBottom: 2,
    },
    footerTextBold: {
      fontSize: 7.5,
      color: themeColors.primaryTextColor || '#6B1A1A',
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
      color: themeColors.bottomBarTextColor || '#333333',
    },
  })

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
          <Text style={{ fontSize: 9.5, color: themeColors.primaryTextColor || '#6B1A1A', fontStyle: 'italic', lineHeight: 1.4 }}>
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
        <Text style={{ color: themeColors.bottomBarDividerColor || '#D4AF37', fontSize: 8 }}>|</Text>
        <Text style={S.footerBottomText}>Thank You</Text>
      </View>
    </View>
  )
}
