import React from 'react'
import { View, Image } from '@react-pdf/renderer'

interface PremiumWatermarkProps {
  getAsset: (p: string) => string;
  tintColor?: string; // Optional: If we want to simulate a tint, though usually just opacity on PNG
  opacity?: number;
}

export const PremiumWatermark = ({ getAsset, tintColor, opacity = 0.08 }: PremiumWatermarkProps) => (
  <View fixed style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: -2, overflow: 'hidden' }}>
    {Array.from({ length: 7 }).map((_, row) => (
      <View key={row} style={{ flexDirection: 'row', marginTop: row === 0 ? -20 : 120, marginLeft: row % 2 === 0 ? -60 : 30 }}>
        {Array.from({ length: 4 }).map((_, col) => (
           <Image 
             key={col} 
             src={getAsset("/logo.png")}
             style={{ width: 160, height: 80, objectFit: 'contain', opacity: opacity, transform: 'rotate(-25deg)', marginRight: 80 }} 
           />
        ))}
      </View>
    ))}
    {/* Optional tint overlay if a color is provided, but typically the background color provides the tint */}
    {tintColor && (
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: tintColor, opacity: 0.1 }} />
    )}
  </View>
)
