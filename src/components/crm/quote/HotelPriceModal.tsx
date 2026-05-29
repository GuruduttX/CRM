"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HotelNightPricing, HotelService } from "@/lib/crm-data";
import { useState, useEffect } from "react";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  hotel: HotelService;
  pricing: HotelNightPricing;
  onSave: (pricing: HotelNightPricing, applyToAll: boolean) => void;
}

export function HotelPriceModal({ open, onOpenChange, hotel, pricing, onSave }: Props) {
  const [localPricing, setLocalPricing] = useState<HotelNightPricing>({ ...pricing });
  const [applyToAll, setApplyToAll] = useState(false);

  useEffect(() => {
    if (open) {
      setLocalPricing({ ...pricing });
    }
  }, [open, pricing]);

  const handleChange = (field: keyof HotelNightPricing, value: string) => {
    setLocalPricing(prev => ({ ...prev, [field]: parseInt(value) || 0 }));
  };

  const roomTotal = localPricing.roomPrice * hotel.occupancy.noOfRooms;
  const awebTotal = localPricing.awebPrice * hotel.occupancy.aweb;
  const cwebTotal = localPricing.cwebPrice * hotel.occupancy.cweb;
  const cnbTotal = localPricing.cnbPrice * hotel.occupancy.cnb;
  const grandTotal = roomTotal + awebTotal + cwebTotal + cnbTotal;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Given Price - {pricing.date}</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="text-left font-medium pb-2"></th>
                <th className="text-center font-medium pb-2">Price (INR)</th>
                <th className="text-center font-medium pb-2">Quantity</th>
                <th className="text-right font-medium pb-2">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              <tr>
                <td className="py-3 font-medium">/Room ({hotel.occupancy.paxPerRoom}P)</td>
                <td className="py-3"><Input type="number" className="h-8 w-24 mx-auto text-center" value={localPricing.roomPrice || ''} onChange={e => handleChange('roomPrice', e.target.value)} /></td>
                <td className="py-3 text-center text-muted-foreground">{hotel.occupancy.noOfRooms}</td>
                <td className="py-3 text-right font-medium">₹{roomTotal.toLocaleString()}</td>
              </tr>
              <tr>
                <td className="py-3 font-medium">/AWEB</td>
                <td className="py-3"><Input type="number" className="h-8 w-24 mx-auto text-center" value={localPricing.awebPrice || ''} onChange={e => handleChange('awebPrice', e.target.value)} /></td>
                <td className="py-3 text-center text-muted-foreground">{hotel.occupancy.aweb}</td>
                <td className="py-3 text-right font-medium">₹{awebTotal.toLocaleString()}</td>
              </tr>
              <tr>
                <td className="py-3 font-medium">/CWEB</td>
                <td className="py-3"><Input type="number" className="h-8 w-24 mx-auto text-center" value={localPricing.cwebPrice || ''} onChange={e => handleChange('cwebPrice', e.target.value)} /></td>
                <td className="py-3 text-center text-muted-foreground">{hotel.occupancy.cweb}</td>
                <td className="py-3 text-right font-medium">₹{cwebTotal.toLocaleString()}</td>
              </tr>
              <tr>
                <td className="py-3 font-medium">/CNB</td>
                <td className="py-3"><Input type="number" className="h-8 w-24 mx-auto text-center" value={localPricing.cnbPrice || ''} onChange={e => handleChange('cnbPrice', e.target.value)} /></td>
                <td className="py-3 text-center text-muted-foreground">{hotel.occupancy.cnb}</td>
                <td className="py-3 text-right font-medium">₹{cnbTotal.toLocaleString()}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="border-t border-border">
                <td colSpan={3} className="py-4 text-right font-bold">Total</td>
                <td className="py-4 text-right font-bold text-lg text-emerald-600">₹{grandTotal.toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        
        {hotel.stayNights.length > 1 && (
          <div className="flex items-center gap-2 pb-4 px-1">
            <input 
              type="checkbox" 
              id="applyAll" 
              className="rounded border-gray-300 w-4 h-4 text-primary"
              checked={applyToAll}
              onChange={e => setApplyToAll(e.target.checked)}
            />
            <label htmlFor="applyAll" className="text-sm font-medium cursor-pointer">
              Apply this price to all {hotel.stayNights.length} selected nights
            </label>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => { onSave(localPricing, applyToAll); onOpenChange(false); }}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
