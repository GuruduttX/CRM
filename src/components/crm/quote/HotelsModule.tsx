"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HotelService, HotelSpecialInclusion, HotelNightPricing } from "@/lib/crm-data";
import { Plus, Trash2, Settings2, CheckSquare, Square, AlertTriangle } from "lucide-react";
import { HotelPriceModal } from "./HotelPriceModal";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { motion, AnimatePresence } from "framer-motion";
import { CmsLookupInput } from "@/components/ui/CmsLookupInput";

export interface AvailableNight {
  id: string;
  label: string;
  dateStr: string;
}

interface Props {
  hotels: HotelService[];
  setHotels: (hotels: HotelService[]) => void;
  hotelInclusions: HotelSpecialInclusion[];
  setHotelInclusions: (inc: HotelSpecialInclusion[]) => void;
  availableNights: AvailableNight[];
  showErrors?: boolean;
}

export function HotelsModule({ hotels, setHotels, hotelInclusions, setHotelInclusions, availableNights, showErrors = false }: Props) {
  
  const [editingPrice, setEditingPrice] = useState<{ hotelIdx: number, priceIdx: number } | null>(null);

  const handleAddHotel = () => {
    const newHotel: HotelService = {
      id: Math.random().toString(),
      stayNights: [],
      name: "", city: "", stars: "3 Star", mealPlan: "", roomType: "",
      occupancy: { paxPerRoom: 2, noOfRooms: 1, aweb: 0, cweb: 0, cnb: 0 },
      pricingDetails: []
    };
    setHotels([...hotels, newHotel]);
  };

  const updateHotel = (index: number, field: keyof HotelService, value: any) => {
    const newHotels = [...hotels];
    newHotels[index] = { ...newHotels[index], [field]: value };
    setHotels(newHotels);
  };

  const updateOccupancy = (index: number, field: keyof HotelService['occupancy'], value: number) => {
    const newHotels = [...hotels];
    newHotels[index].occupancy = { ...newHotels[index].occupancy, [field]: value };
    setHotels(newHotels);
  };

  const handleToggleNight = (hotelIndex: number, nightId: string, dateStr: string) => {
    const hotel = hotels[hotelIndex];
    const isSelected = hotel.stayNights.includes(nightId);
    
    let newStayNights = [...hotel.stayNights];
    let newPricingDetails = [...hotel.pricingDetails];
    
    if (isSelected) {
      newStayNights = newStayNights.filter(n => n !== nightId);
      newPricingDetails = newPricingDetails.filter(p => p.date !== dateStr);
    } else {
      newStayNights.push(nightId);
      // Sort stay nights based on availableNights order
      newStayNights.sort((a, b) => availableNights.findIndex(n => n.id === a) - availableNights.findIndex(n => n.id === b));
      newPricingDetails.push({ date: dateStr, roomPrice: 0, awebPrice: 0, cwebPrice: 0, cnbPrice: 0 });
    }
    
    const newHotels = [...hotels];
    newHotels[hotelIndex].stayNights = newStayNights;
    newHotels[hotelIndex].pricingDetails = newPricingDetails;
    setHotels(newHotels);
  };

  const handleSavePrice = (pricing: HotelNightPricing, applyToAll: boolean) => {
    if (!editingPrice) return;
    const newHotels = [...hotels];
    if (applyToAll) {
      newHotels[editingPrice.hotelIdx].pricingDetails = newHotels[editingPrice.hotelIdx].pricingDetails.map(p => ({
        ...p,
        roomPrice: pricing.roomPrice,
        awebPrice: pricing.awebPrice,
        cwebPrice: pricing.cwebPrice,
        cnbPrice: pricing.cnbPrice,
      }));
    } else {
      newHotels[editingPrice.hotelIdx].pricingDetails[editingPrice.priceIdx] = pricing;
    }
    setHotels(newHotels);
  };

  const handleDuplicate = (index: number) => {
    const cloned = JSON.parse(JSON.stringify(hotels[index]));
    cloned.id = Math.random().toString();
    const newHotels = [...hotels];
    newHotels.splice(index + 1, 0, cloned);
    setHotels(newHotels);
  };

  const handleNextNight = (index: number) => {
    const cloned = JSON.parse(JSON.stringify(hotels[index])) as HotelService;
    cloned.id = Math.random().toString();
    
    // Auto select next available night
    if (cloned.stayNights.length > 0) {
      const lastNightId = cloned.stayNights[cloned.stayNights.length - 1];
      const nextIdx = availableNights.findIndex(n => n.id === lastNightId) + 1;
      if (nextIdx < availableNights.length) {
        const nextNight = availableNights[nextIdx];
        cloned.stayNights = [nextNight.id];
        cloned.pricingDetails = [{ date: nextNight.dateStr, roomPrice: 0, awebPrice: 0, cwebPrice: 0, cnbPrice: 0 }];
      }
    }
    const newHotels = [...hotels];
    newHotels.splice(index + 1, 0, cloned);
    setHotels(newHotels);
  };

  const accommodationsTotal = hotels.reduce((acc, h) => {
    const hotelCost = h.pricingDetails.reduce((hAcc, p) => {
      return hAcc + (p.roomPrice * h.occupancy.noOfRooms) + 
                    (p.awebPrice * h.occupancy.aweb) + 
                    (p.cwebPrice * h.occupancy.cweb) + 
                    (p.cnbPrice * h.occupancy.cnb);
    }, 0);
    return acc + hotelCost;
  }, 0) + hotelInclusions.reduce((acc, inc) => acc + inc.totalPrice, 0);

  return (
    <div className="space-y-8">
      {/* Hotels Section */}
      <div className="space-y-1">
        <h2 className="text-[22px] font-display font-semibold flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 22v-6.57"/><path d="M12 11h.01"/><path d="M12 7h.01"/><path d="M14 15.43V22"/><path d="M15 16a5 5 0 0 0-6 0"/><path d="M16 11h.01"/><path d="M16 7h.01"/><path d="M8 11h.01"/><path d="M8 7h.01"/><rect x="4" y="2" width="16" height="20" rx="2"/></svg>
          </div>
          Hotels
        </h2>
        <p className="text-[13px] text-muted-foreground">Please add hotel details (if included in package) with services provided for each hotel and the selling cost price.</p>
        <p className="text-[13px] text-muted-foreground flex items-center gap-1"><span className="text-amber-500">💡</span> Tip: To speed up the process of adding multiple hotels, use <b>Next Night</b> or <b>Duplicate</b> actions.</p>
      </div>

      <AnimatePresence>
        {hotels.map((hotel, index) => (
          <motion.div 
            key={hotel.id} 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-col xl:flex-row gap-0 border border-border/70 rounded-xl overflow-hidden bg-card shadow-sm group"
          >
            {/* Left Side: Form */}
            <div className="flex-1 p-5 space-y-5 bg-card">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                
                <div className="space-y-1.5 md:col-span-1">
                  <Label className="font-bold">Stay Nights</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={`w-full justify-start text-left font-normal ${(showErrors && hotel.stayNights.length === 0) ? 'border-destructive/60 bg-destructive/5 text-destructive hover:bg-destructive/10' : ''}`}>
                        {hotel.stayNights.length > 0 ? `${hotel.stayNights.length} night(s) selected` : "Select night(s)..."}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-56 p-0" align="start">
                      <div className="p-2 space-y-1 max-h-60 overflow-y-auto">
                        {availableNights.length === 0 ? (
                          <div className="text-sm text-muted-foreground p-2">Please set Total Nights in Step 1 first.</div>
                        ) : (
                          availableNights.map(night => (
                            <div 
                              key={night.id} 
                              className="flex items-center gap-2 p-2 rounded-md hover:bg-secondary cursor-pointer text-sm"
                              onClick={() => handleToggleNight(index, night.id, night.dateStr)}
                            >
                              {hotel.stayNights.includes(night.id) ? <CheckSquare className="w-4 h-4 text-primary" /> : <Square className="w-4 h-4 text-muted-foreground" />}
                              <span>{night.label}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </PopoverContent>
                  </Popover>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {hotel.stayNights.map(nid => {
                      const n = availableNights.find(x => x.id === nid);
                      return n ? <span key={nid} className="text-[11px] bg-primary/10 text-primary px-2 py-0.5 rounded border border-primary/20 flex items-center gap-1"><CheckSquare className="w-3 h-3"/> {n.label.split('(')[0].trim()}</span> : null;
                    })}
                  </div>
                </div>

                <div className="space-y-1.5 md:col-span-1">
                  <Label className="font-bold">Hotel</Label>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <CmsLookupInput 
                        collectionName="hotels"
                        placeholder="Type to search..." 
                        value={hotel.name} 
                        onChange={val => updateHotel(index, 'name', val)} 
                        className={(showErrors && !hotel.name) ? 'border-destructive/60 bg-destructive/5 placeholder:text-destructive/50' : ''}
                      />
                      {(showErrors && !hotel.name) && <div className="text-[11px] text-white bg-destructive px-2 py-1 rounded-b-md inline-block mt-[-2px]">Hotel field is required</div>}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 md:col-span-1">
                  <Label className="font-bold">Meal Plan</Label>
                  <Input 
                    placeholder="Type to search..." 
                    value={hotel.mealPlan} 
                    onChange={e => updateHotel(index, 'mealPlan', e.target.value)} 
                    className={(showErrors && !hotel.mealPlan) ? 'border-destructive/60 bg-destructive/5 placeholder:text-destructive/50' : ''}
                  />
                  {(showErrors && !hotel.mealPlan) && <div className="text-[11px] text-white bg-destructive px-2 py-1 rounded-b-md inline-block mt-[-2px]">Meal Plan is required</div>}
                </div>

                <div className="space-y-1.5 md:col-span-1">
                  <Label className="font-bold">Room Type</Label>
                  <Input 
                    placeholder="Type to search..." 
                    value={hotel.roomType} 
                    onChange={e => updateHotel(index, 'roomType', e.target.value)} 
                    className={(showErrors && !hotel.roomType) ? 'border-destructive/60 bg-destructive/5 placeholder:text-destructive/50' : ''}
                  />
                  {(showErrors && !hotel.roomType) && <div className="text-[11px] text-white bg-destructive px-2 py-1 rounded-b-md inline-block mt-[-2px]">Room type is required</div>}
                </div>

              </div>

              {/* Occupancy Row */}
              <div className="flex flex-wrap gap-4 pt-2">
                <div className="space-y-1">
                  <Label className="text-[12px] text-muted-foreground font-semibold">Pax/room (WoEB)</Label>
                  <Input type="number" className="w-24 h-9" value={hotel.occupancy.paxPerRoom} onChange={e => updateOccupancy(index, 'paxPerRoom', parseInt(e.target.value)||0)} />
                </div>
                <div className="space-y-1">
                  <Label className="text-[12px] text-muted-foreground font-semibold">No. of rooms</Label>
                  <Input type="number" className="w-24 h-9" value={hotel.occupancy.noOfRooms} onChange={e => updateOccupancy(index, 'noOfRooms', parseInt(e.target.value)||0)} />
                </div>
                <div className="space-y-1">
                  <Label className="text-[12px] text-muted-foreground font-semibold">AWEB</Label>
                  <Input type="number" className="w-24 h-9" value={hotel.occupancy.aweb} onChange={e => updateOccupancy(index, 'aweb', parseInt(e.target.value)||0)} />
                </div>
                <div className="space-y-1">
                  <Label className="text-[12px] text-muted-foreground font-semibold">CWEB</Label>
                  <Input type="number" className="w-24 h-9" value={hotel.occupancy.cweb} onChange={e => updateOccupancy(index, 'cweb', parseInt(e.target.value)||0)} />
                </div>
                <div className="space-y-1">
                  <Label className="text-[12px] text-muted-foreground font-semibold">CNB</Label>
                  <Input type="number" className="w-24 h-9" value={hotel.occupancy.cnb} onChange={e => updateOccupancy(index, 'cnb', parseInt(e.target.value)||0)} />
                </div>
              </div>
            </div>

            {/* Right Side: Prices */}
            <div className="xl:w-[420px] shrink-0 border-t xl:border-t-0 xl:border-l border-border/70 bg-secondary/20 p-5 flex flex-col relative">
               <div className="flex items-center justify-between mb-4">
                 <h4 className="font-bold">Prices</h4>
                 <div className="flex gap-2">
                    {/* Placeholder icons */}
                 </div>
               </div>

               <div className="flex-1">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground text-[12px]">
                        <th className="text-left font-medium pb-2">Date</th>
                        <th className="text-center font-medium pb-2">Rate <span className="text-[10px]">N/A</span></th>
                        <th className="text-right font-medium pb-2">Given <span className="text-[10px]">N/A</span></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {hotel.pricingDetails.map((price, pIdx) => {
                        const totalForNight = (price.roomPrice * hotel.occupancy.noOfRooms) + 
                                              (price.awebPrice * hotel.occupancy.aweb) + 
                                              (price.cwebPrice * hotel.occupancy.cweb) + 
                                              (price.cnbPrice * hotel.occupancy.cnb);
                        const isZero = totalForNight === 0;

                        return (
                          <tr key={price.date}>
                            <td className="py-3">
                              <div className="font-medium text-[13px]">{price.date}</div>
                            </td>
                            <td className="py-3 text-center text-muted-foreground text-[12px]">INR N/A</td>
                            <td className="py-3 text-right">
                              <button 
                                onClick={() => setEditingPrice({ hotelIdx: index, priceIdx: pIdx })}
                                className={`px-4 py-1.5 rounded-md font-semibold text-[13px] inline-flex items-center gap-1.5 transition-colors ${isZero ? 'bg-amber-400 text-amber-950 hover:bg-amber-500' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}
                              >
                                {isZero && <AlertTriangle className="w-3.5 h-3.5" />}
                                INR {totalForNight.toLocaleString()}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {hotel.pricingDetails.length === 0 && (
                        <tr>
                          <td colSpan={3} className="py-6 text-center text-muted-foreground text-[12px]">Select Stay Nights to see pricing</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
               </div>

               <div className="pt-4 mt-auto flex gap-2">
                 <Button variant="outline" className="text-blue-600 bg-blue-50/50 hover:bg-blue-100 hover:text-blue-700 border-blue-200" onClick={() => handleNextNight(index)}><Plus className="w-4 h-4 mr-1.5"/> Next Night</Button>
                 <Button variant="outline" onClick={() => handleDuplicate(index)}>Duplicate</Button>
                 <Button variant="ghost" className="text-muted-foreground hover:text-destructive" onClick={() => setHotels(hotels.filter((_, i) => i !== index))}>Remove</Button>
               </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      <div className="pt-2">
        <Button onClick={handleAddHotel} variant="outline" className="border-dashed border-2 border-primary/20 text-primary hover:bg-primary/5 w-full h-12">
          <Plus className="w-5 h-5 mr-2" /> Add Hotel
        </Button>
      </div>

      <div className="border-t border-border/50 pt-6 space-y-4">
        <h3 className="text-[16px] font-bold">Any special inclusions in hotels</h3>
        <p className="text-[13px] text-muted-foreground">Add any extra services for hotels e.g. special dinner, honeymoon cake etc.</p>

        <div className="space-y-2">
          <div className="grid grid-cols-12 gap-3 text-[12px] font-bold text-foreground">
            <div className="col-span-3">Service</div>
            <div className="col-span-3">Hotel</div>
            <div className="col-span-2">Night</div>
            <div className="col-span-2">Total Price (INR)</div>
            <div className="col-span-2">Comments</div>
          </div>
          <AnimatePresence>
            {hotelInclusions.map((inc, i) => (
              <motion.div key={inc.id} initial={{opacity:0, y:5}} animate={{opacity:1, y:0}} exit={{opacity:0}} className="grid grid-cols-12 gap-3 items-start relative group">
                <div className="col-span-3"><CmsLookupInput collectionName="hotel_services" placeholder="Select or add a service..." value={inc.service} onChange={val => { const arr=[...hotelInclusions]; arr[i].service=val; setHotelInclusions(arr); }} /></div>
                <div className="col-span-3">
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={inc.hotelId} onChange={e => { const arr=[...hotelInclusions]; arr[i].hotelId=e.target.value; setHotelInclusions(arr); }}>
                    <option value="" disabled>Type to search...</option>
                    {hotels.filter(h => h.name).map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={inc.night} onChange={e => { const arr=[...hotelInclusions]; arr[i].night=e.target.value; setHotelInclusions(arr); }}>
                    <option value="" disabled>Select night...</option>
                    {availableNights.map(n => <option key={n.id} value={n.id}>{n.label.split('(')[0].trim()}</option>)}
                  </select>
                </div>
                <div className="col-span-2"><Input type="number" placeholder="e.g. 3000" value={inc.totalPrice||''} onChange={e => { const arr=[...hotelInclusions]; arr[i].totalPrice=parseInt(e.target.value)||0; setHotelInclusions(arr); }} /></div>
                <div className="col-span-2 flex items-center gap-2">
                  <Input placeholder="Any comments..." value={inc.comments} onChange={e => { const arr=[...hotelInclusions]; arr[i].comments=e.target.value; setHotelInclusions(arr); }} />
                  <button onClick={() => setHotelInclusions(hotelInclusions.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition p-2"><Trash2 className="w-4 h-4"/></button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <Button variant="outline" className="text-blue-600 bg-blue-50/50 hover:bg-blue-100 border-blue-200" onClick={() => setHotelInclusions([...hotelInclusions, { id: Math.random().toString(), service: '', hotelId: '', night: '', totalPrice: 0, comments: '' }])}>
          <Plus className="w-4 h-4 mr-2"/> Add Service
        </Button>
      </div>

      <div className="sticky bottom-0 right-0 ml-auto w-[280px] bg-amber-100 text-amber-900 border border-amber-200 p-4 rounded-xl shadow-lg flex flex-col mt-8 z-10">
        <div className="text-[13px] font-bold uppercase tracking-wider text-amber-800/70 mb-1">Accommodations Total</div>
        <div className="text-2xl font-bold">₹{accommodationsTotal.toLocaleString()}</div>
      </div>

      {editingPrice && (
        <HotelPriceModal 
          open={!!editingPrice} 
          onOpenChange={(v) => !v && setEditingPrice(null)} 
          hotel={hotels[editingPrice.hotelIdx]} 
          pricing={hotels[editingPrice.hotelIdx].pricingDetails[editingPrice.priceIdx]}
          onSave={handleSavePrice}
        />
      )}
    </div>
  );
}
