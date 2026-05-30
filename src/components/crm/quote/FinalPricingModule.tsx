"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Info, BedDouble, PlaneTakeoff, Car, Star } from "lucide-react";
import { useMemo } from "react";
import { HotelService, TransportService, ExtraTransportService, FlightService, ExtraService } from "@/lib/crm-data";

interface Props {
  pricing: any; // Using any for fast prototyping, but strictly follows Quote.pricing
  setPricing: (p: any) => void;
  totals: {
    hotel: number;
    transport: number;
    flight: number;
    extra: number;
    totalCost: number;
  };
  hotels: HotelService[];
  flights: FlightService[];
  transports: TransportService[];
  extraTransports: ExtraTransportService[];
  extras: ExtraService[];
  availableNights: { id: string; label: string; dateStr: string }[];
  tripDetails: any;
  travellers: any;
  onSaveQuote: () => void;
  onCancel: () => void;
}

export function FinalPricingModule({ 
  pricing, setPricing, totals, hotels, flights, transports, extraTransports, extras, availableNights, tripDetails, travellers, onSaveQuote, onCancel 
}: Props) {
  
  // LIVE CALCULATIONS
  const calcs = useMemo(() => {
    let markupAmount = 0;
    if (pricing.markupType === "Percentage") {
      markupAmount = totals.totalCost * (pricing.markupValue / 100);
    } else {
      markupAmount = pricing.markupValue;
    }

    let gstAmount = 0;
    if (pricing.gstEnabled) {
      let baseForTax = 0;
      if (pricing.taxAppliedOn === "Cost Only") baseForTax = totals.totalCost;
      else if (pricing.taxAppliedOn === "Markup Only") baseForTax = markupAmount;
      else baseForTax = totals.totalCost + markupAmount; // Cost + Markup
      
      gstAmount = baseForTax * (pricing.gstPercent / 100);
    }

    let finalValue = totals.totalCost + markupAmount + gstAmount;

    // Rounding
    let roundedValue = finalValue;
    if (pricing.rounding === "Round 1") roundedValue = Math.round(finalValue);
    else if (pricing.rounding === "Round 10") roundedValue = Math.round(finalValue / 10) * 10;
    else if (pricing.rounding === "Round 100") roundedValue = Math.round(finalValue / 100) * 100;
    else if (pricing.rounding === "Round 1000") roundedValue = Math.round(finalValue / 1000) * 1000;

    return { markupAmount, gstAmount, finalValue, roundedValue };
  }, [totals.totalCost, pricing.markupType, pricing.markupValue, pricing.taxAppliedOn, pricing.gstEnabled, pricing.gstPercent, pricing.rounding]);

  const startDateStr = tripDetails.startDate ? new Date(tripDetails.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A';

  return (
    <div className="w-full space-y-6 pt-8 mt-8 border-t border-border/50 animate-in fade-in duration-500">
      
      {/* 1. Internal Comments */}
      <div className="space-y-2">
        <Label className="font-bold text-[14px]">Any internal comments for this quote <span className="text-muted-foreground font-normal">(optional)</span></Label>
        <textarea 
          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" 
          placeholder="Any internal comments regarding customer request or anything special about this quote or anything else..."
          value={pricing.internalComments}
          onChange={e => setPricing({...pricing, internalComments: e.target.value})}
        />
      </div>

      {/* 2. Summary Header + Floating Cards */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-[18px] font-bold text-foreground">Summary</h2>
          <p className="text-[13px] text-muted-foreground">Please review the quote's data before creating.</p>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-4 lg:items-stretch">
          {/* Stats Card */}
          <div className="flex-1 border border-border/60 bg-card rounded-md p-4 flex gap-8 md:gap-16 items-center shadow-sm">
            <div>
              <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Start Date</div>
              <div className="font-semibold text-[15px]">{startDateStr}</div>
            </div>
            <div>
              <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Duration</div>
              <div className="font-semibold text-[15px]">{tripDetails.totalNights} Nights, {tripDetails.totalNights + 1} Days</div>
            </div>
            <div>
              <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Pax</div>
              <div className="font-semibold text-[15px]">{travellers.adults} Adults {travellers.children > 0 ? `, ${travellers.children} Children` : ''}</div>
            </div>
          </div>
          
          {/* Floating Totals Row */}
          <div className="flex gap-2 lg:gap-4 overflow-x-auto pb-2 lg:pb-0 hide-scrollbar">
            <div className="border border-blue-200 bg-blue-50/50 dark:bg-blue-900/10 dark:border-blue-900/30 rounded-md px-5 py-3 flex flex-col justify-center min-w-[140px] shadow-sm shrink-0">
              <div className="text-[12px] font-bold text-blue-600/80 mb-1">Total Cost</div>
              <div className="font-semibold text-[18px]">INR {totals.totalCost.toLocaleString()}</div>
            </div>
            {hotels.length > 0 && (
              <div className="border border-border/60 bg-card rounded-md px-5 py-3 flex flex-col justify-center min-w-[120px] shadow-sm shrink-0">
                <div className="text-[12px] font-bold text-muted-foreground mb-1">Hotels</div>
                <div className="font-semibold text-[16px]">INR {totals.hotel.toLocaleString()}</div>
              </div>
            )}
            {flights.length > 0 && (
              <div className="border border-border/60 bg-card rounded-md px-5 py-3 flex flex-col justify-center min-w-[120px] shadow-sm shrink-0">
                <div className="text-[12px] font-bold text-muted-foreground mb-1">Flights</div>
                <div className="font-semibold text-[16px]">INR {totals.flight.toLocaleString()}</div>
              </div>
            )}
            {(transports.length > 0 || extraTransports.length > 0) && (
              <div className="border border-border/60 bg-card rounded-md px-5 py-3 flex flex-col justify-center min-w-[120px] shadow-sm shrink-0">
                <div className="text-[12px] font-bold text-muted-foreground mb-1">Transport</div>
                <div className="font-semibold text-[16px]">INR {totals.transport.toLocaleString()}</div>
              </div>
            )}
            {extras.length > 0 && (
              <div className="border border-border/60 bg-card rounded-md px-5 py-3 flex flex-col justify-center min-w-[120px] shadow-sm shrink-0">
                <div className="text-[12px] font-bold text-muted-foreground mb-1">Extras</div>
                <div className="font-semibold text-[16px]">INR {totals.extra.toLocaleString()}</div>
              </div>
            )}
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground text-right lg:mr-4 leading-tight pt-1">
          It is the total cost price for all the provided services. This is NOT the selling price.
        </p>
      </div>

      {/* --- DYNAMIC MODULES --- */}

      {/* Accommodation Summary */}
      {hotels.length > 0 && (
        <div className="space-y-3 pt-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center">
              <BedDouble className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-[16px]">Accommodation</h3>
          </div>
          <div className="border border-border rounded-md overflow-hidden bg-card text-sm">
            <div className="grid grid-cols-12 bg-muted/30 p-3 font-semibold text-muted-foreground border-b border-border text-[13px]">
              <div className="col-span-2">Night</div>
              <div className="col-span-4">Hotel</div>
              <div className="col-span-2">Meal</div>
              <div className="col-span-2">Rooms</div>
              <div className="col-span-2 text-right">Price</div>
            </div>
            <div className="divide-y divide-border/50">
              {hotels.map((h, i) => (
                <div key={h.id || i} className="grid grid-cols-12 p-3 items-center text-[13px]">
                  <div className="col-span-2">
                    <div className="font-semibold">{h.stayNights.map(nId => availableNights.find(n => n.id === nId)?.label?.split(' ')[0] || nId).join(', ')}</div>
                    <div className="text-[11px] text-muted-foreground">{h.stayNights.map(nId => availableNights.find(n => n.id === nId)?.dateStr || '').join(', ')}</div>
                  </div>
                  <div className="col-span-4 pr-2">
                    <div className="font-semibold">{h.name}</div>
                    <div className="text-[11px] text-muted-foreground">{h.city}, {h.stars}</div>
                  </div>
                  <div className="col-span-2">{h.mealPlan}</div>
                  <div className="col-span-2">
                    <div className="font-semibold">{h.occupancy.noOfRooms} {h.roomType}</div>
                    <div className="text-[11px] text-muted-foreground">{h.occupancy.paxPerRoom * h.occupancy.noOfRooms + h.occupancy.aweb + h.occupancy.cweb + h.occupancy.cnb} Pax</div>
                  </div>
                  <div className="col-span-2 text-right">
                    <div className="font-semibold">INR {h.pricingDetails.reduce((acc, p) => acc + (p.roomPrice * h.occupancy.noOfRooms) + (p.awebPrice * h.occupancy.aweb) + (p.cwebPrice * h.occupancy.cweb) + (p.cnbPrice * h.occupancy.cnb), 0).toLocaleString()}</div>
                    <div className="text-[10px] text-muted-foreground italic">/ N/A</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-muted/10 p-3 flex justify-end items-center border-t border-border">
              <div className="border border-border/80 bg-background rounded px-3 py-1.5 text-[14px]">
                <span className="font-bold mr-2">Total:</span> 
                <span className="text-muted-foreground text-[11px] mr-1">INR</span>
                <span className="font-bold">{totals.hotel.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Flights Summary */}
      {flights.length > 0 && (
        <div className="space-y-3 pt-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center">
              <PlaneTakeoff className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-[16px]">Flights</h3>
          </div>
          <div className="border border-border rounded-md overflow-hidden bg-card text-sm">
            <div className="grid grid-cols-12 bg-muted/30 p-3 font-semibold text-muted-foreground border-b border-border text-[13px]">
              <div className="col-span-3">Route</div>
              <div className="col-span-3">Flight</div>
              <div className="col-span-2">Timing</div>
              <div className="col-span-2">Pax / Class</div>
              <div className="col-span-2 text-right">Price</div>
            </div>
            <div className="divide-y divide-border/50">
              {flights.map((f, i) => (
                <div key={f.id || i} className="p-3">
                  {f.segments.map((seg, sIdx) => (
                    <div key={seg.id || sIdx} className="mb-2 last:mb-0">
                      <div className="text-[10px] font-bold uppercase text-indigo-600 mb-1">{seg.title}</div>
                      {seg.hops.map((hop, hIdx) => (
                        <div key={hop.id || hIdx} className="grid grid-cols-12 items-center text-[13px] mb-2 last:mb-0">
                          <div className="col-span-3 font-medium flex items-center gap-1.5">
                            {hop.departureAirport} <span className="text-muted-foreground text-[10px]">→</span> {hop.arrivalAirport}
                          </div>
                          <div className="col-span-3 pr-2">
                            <div className="font-semibold">{hop.flightNumber || 'TBA'}</div>
                          </div>
                          <div className="col-span-2">
                            <div className="text-[12px]">{hop.departureTime ? new Date(hop.departureTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}</div>
                            <div className="text-[10px] text-muted-foreground">Dep</div>
                          </div>
                          <div className="col-span-2">
                            {hIdx === 0 && (
                              <>
                                <div className="font-semibold">{f.travellers.adults}A {f.travellers.children}C {f.travellers.infants}I</div>
                                <div className="text-[11px] text-muted-foreground">{f.travelClass}</div>
                              </>
                            )}
                          </div>
                          <div className="col-span-2 text-right">
                            {sIdx === 0 && hIdx === 0 && (
                              <>
                                <div className="font-semibold">INR {f.costPrice.toLocaleString()}</div>
                                <div className="text-[10px] text-muted-foreground italic">/ {f.sellingPrice.toLocaleString()}</div>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="bg-muted/10 p-3 flex justify-end items-center border-t border-border">
              <div className="border border-border/80 bg-background rounded px-3 py-1.5 text-[14px]">
                <span className="font-bold mr-2">Total:</span> 
                <span className="text-muted-foreground text-[11px] mr-1">INR</span>
                <span className="font-bold">{totals.flight.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Transportation Summary */}
      {(transports.length > 0 || extraTransports.length > 0) && (
        <div className="space-y-3 pt-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center">
              <Car className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-[16px]">Transportation</h3>
          </div>
          <div className="border border-border rounded-md overflow-hidden bg-card text-sm">
            <div className="grid grid-cols-12 bg-muted/30 p-3 font-semibold text-muted-foreground border-b border-border text-[13px]">
              <div className="col-span-2">Day</div>
              <div className="col-span-3">Service Location</div>
              <div className="col-span-2">Vehicle Type</div>
              <div className="col-span-3">Service Type</div>
              <div className="col-span-2 text-right">Price</div>
            </div>
            <div className="divide-y divide-border/50">
              {transports.map((t, i) => (
                <div key={t.id || i} className="grid grid-cols-12 p-3 items-center text-[13px]">
                  <div className="col-span-2 font-medium">
                    {t.days.map(dId => availableNights.find(n => n.id === dId)?.label?.split(' ')[0] || dId).join(', ')}
                  </div>
                  <div className="col-span-3 pr-2 font-semibold">{t.serviceLocations}</div>
                  <div className="col-span-2">
                    {t.pricing.map((p, pIdx) => (
                      <div key={pIdx} className="text-[12px]">{p.qty}x {p.type}</div>
                    ))}
                  </div>
                  <div className="col-span-3">{t.serviceType}</div>
                  <div className="col-span-2 text-right font-semibold">
                    INR {t.pricing.reduce((acc, p) => acc + (p.given * p.qty), 0).toLocaleString()}
                  </div>
                </div>
              ))}
              {extraTransports.map((e, i) => (
                <div key={e.id || i} className="grid grid-cols-12 p-3 items-center text-[13px] bg-slate-50/50 dark:bg-slate-900/20">
                  <div className="col-span-2 font-medium">{availableNights.find(n => n.id === e.day)?.label?.split(' ')[0] || e.day}</div>
                  <div className="col-span-3 pr-2 font-semibold">{e.service}</div>
                  <div className="col-span-2 text-muted-foreground italic text-[12px]">Extra Transport</div>
                  <div className="col-span-3"></div>
                  <div className="col-span-2 text-right font-semibold">INR {e.totalPrice.toLocaleString()}</div>
                </div>
              ))}
            </div>
            <div className="bg-muted/10 p-3 flex justify-end items-center border-t border-border">
              <div className="border border-border/80 bg-background rounded px-3 py-1.5 text-[14px]">
                <span className="font-bold mr-2">Total:</span> 
                <span className="text-muted-foreground text-[11px] mr-1">INR</span>
                <span className="font-bold">{totals.transport.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Extras Summary */}
      {extras.length > 0 && (
        <div className="space-y-3 pt-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center">
              <Star className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-[16px]">Extra Services / Sightseeing</h3>
          </div>
          <div className="border border-border rounded-md overflow-hidden bg-card text-sm">
            <div className="grid grid-cols-12 bg-muted/30 p-3 font-semibold text-muted-foreground border-b border-border text-[13px]">
              <div className="col-span-4">Service</div>
              <div className="col-span-3">Date</div>
              <div className="col-span-3">Comments</div>
              <div className="col-span-2 text-right">Price</div>
            </div>
            <div className="divide-y divide-border/50">
              {extras.map((ex, i) => (
                <div key={ex.id || i} className="grid grid-cols-12 p-3 items-center text-[13px]">
                  <div className="col-span-4 pr-2 font-semibold">{ex.serviceName}</div>
                  <div className="col-span-3">{availableNights.find(n => n.id === ex.dateId)?.label || ex.dateId}</div>
                  <div className="col-span-3 text-muted-foreground text-[12px] truncate pr-2">{ex.comments || '--'}</div>
                  <div className="col-span-2 text-right font-semibold">INR {ex.totalPrice.toLocaleString()}</div>
                </div>
              ))}
            </div>
            <div className="bg-muted/10 p-3 flex justify-end items-center border-t border-border">
              <div className="border border-border/80 bg-background rounded px-3 py-1.5 text-[14px]">
                <span className="font-bold mr-2">Total:</span> 
                <span className="text-muted-foreground text-[11px] mr-1">INR</span>
                <span className="font-bold">{totals.extra.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- PRICING SECTION --- */}
      <div className="pt-8 mt-8 border-t border-border/50">
        {/* 3. Pricing Strategy */}
        <div className="bg-slate-50/50 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-800 rounded-lg p-5 mb-6">
          <div className="flex flex-wrap gap-6 items-end">
            <div className="space-y-1.5 w-[200px]">
              <Label className="text-[12px] font-bold">Pricing Strategy</Label>
              <Select value={pricing.strategy} onValueChange={v => setPricing({...pricing, strategy: v})}>
                <SelectTrigger className="h-9 bg-white dark:bg-background"><SelectValue/></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Overall">Overall</SelectItem>
                  <SelectItem value="Per Person">Per Person</SelectItem>
                  <SelectItem value="Per Couple">Per Couple</SelectItem>
                  <SelectItem value="Group Pricing">Group Pricing</SelectItem>
                  <SelectItem value="Custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 w-[140px]">
              <Label className="text-[12px] font-bold">Selling Currency</Label>
              <Select value={pricing.currency} onValueChange={v => setPricing({...pricing, currency: v})}>
                <SelectTrigger className="h-9 bg-white dark:bg-background"><SelectValue/></SelectTrigger>
                <SelectContent>
                  <SelectItem value="INR">INR</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="AED">AED</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 w-[120px]">
              <Label className="text-[12px] font-bold flex items-center gap-2">
                Total FOC <span className="bg-orange-100 text-orange-700 text-[9px] px-1.5 py-0.5 rounded font-bold">NEW</span>
                <Info className="w-3.5 h-3.5 text-muted-foreground" />
              </Label>
              <Input type="number" min={0} value={pricing.foc} onChange={e => setPricing({...pricing, foc: parseInt(e.target.value)||0})} className="h-9 bg-white dark:bg-background" />
            </div>
          </div>
        </div>

        {/* 4. Set Markup, Tax and Rounding */}
        <div className="space-y-4">
          <h2 className="text-[16px] font-bold text-blue-600 dark:text-blue-400">Set Markup, Tax and Rounding</h2>
          
          <div className="border border-border rounded-md overflow-hidden">
            {/* Table Headers */}
            <div className="grid grid-cols-12 bg-muted/40 p-3 text-[12px] font-bold border-b border-border text-center items-center">
              <div className="col-span-2 text-right pr-4">Cost Price ({pricing.currency})</div>
              <div className="col-span-3">Markup</div>
              <div className="col-span-2">Tax Applied On</div>
              <div className="col-span-2 flex items-center justify-center gap-2">
                <Checkbox checked={pricing.gstEnabled} onCheckedChange={(c) => setPricing({...pricing, gstEnabled: !!c})} />
                GST %
              </div>
              <div className="col-span-2">Total ({pricing.currency})</div>
              <div className="col-span-1">Round</div>
            </div>
            
            {/* Table Row (Controls) */}
            <div className="grid grid-cols-12 p-3 items-center gap-2 border-b border-border">
              <div className="col-span-2 text-right pr-4 font-semibold"></div>
              
              <div className="col-span-3 flex gap-2">
                <Select value={pricing.markupType} onValueChange={v => setPricing({...pricing, markupType: v})}>
                  <SelectTrigger className="h-9 bg-background"><SelectValue/></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Percentage">Percentage</SelectItem>
                    <SelectItem value="Fixed Amount">Fixed Amount</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative flex-1">
                  <Input type="number" min={0} value={pricing.markupValue} onChange={e => setPricing({...pricing, markupValue: parseFloat(e.target.value)||0})} className="h-9 pr-6" />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[12px] text-muted-foreground">{pricing.markupType === 'Percentage' ? '%' : ''}</span>
                </div>
              </div>

              <div className="col-span-2">
                <Select value={pricing.taxAppliedOn} onValueChange={v => setPricing({...pricing, taxAppliedOn: v})}>
                  <SelectTrigger className="h-9 bg-background"><SelectValue/></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cost Only">Cost Only</SelectItem>
                    <SelectItem value="Markup Only">Markup Only</SelectItem>
                    <SelectItem value="Cost + Markup">Cost + Markup</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="col-span-2 flex items-center justify-center gap-2">
                <Select disabled={!pricing.gstEnabled} value={pricing.gstPercent.toString()} onValueChange={v => setPricing({...pricing, gstPercent: parseFloat(v)})}>
                  <SelectTrigger className="h-9 w-20 bg-background"><SelectValue/></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">0</SelectItem>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="12">12</SelectItem>
                    <SelectItem value="18">18</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-[12px]">%</span>
              </div>

              <div className="col-span-2 text-center font-bold text-[14px]"></div>

              <div className="col-span-1">
                <Select value={pricing.rounding} onValueChange={v => setPricing({...pricing, rounding: v})}>
                  <SelectTrigger className="h-9 bg-background px-2 text-[12px]"><SelectValue/></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="No rounding">None</SelectItem>
                    <SelectItem value="Round 1">1</SelectItem>
                    <SelectItem value="Round 10">10</SelectItem>
                    <SelectItem value="Round 100">100</SelectItem>
                    <SelectItem value="Round 1000">1000</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* TOTAL ROW */}
            <div className="grid grid-cols-12 p-3 items-center bg-yellow-50/50 dark:bg-yellow-900/10 font-bold text-[14px]">
              <div className="col-span-2 flex justify-between pr-4 items-center">
                <span className="italic text-[13px]">Total</span>
                <span>{totals.totalCost.toLocaleString()}</span>
              </div>
              
              <div className="col-span-3 text-center text-[13px]">
                {pricing.markupType === "Percentage" ? `${pricing.markupValue}%` : `+${pricing.markupValue}`}
                <span className="block text-[10px] font-normal text-muted-foreground mt-0.5">= {calcs.markupAmount.toLocaleString()}</span>
              </div>

              <div className="col-span-2 text-center text-[13px] italic">
                {pricing.taxAppliedOn}
              </div>

              <div className="col-span-2 text-center">
                {pricing.gstEnabled ? calcs.gstAmount.toLocaleString() : "0"}
              </div>

              <div className="col-span-2 text-center text-[15px]">
                {calcs.finalValue.toLocaleString()}
                <span className="text-[10px] font-normal text-muted-foreground ml-1">{pricing.currency}</span>
              </div>

              <div className="col-span-1 text-right pr-2 text-[15px] text-blue-700 dark:text-blue-400">
                {calcs.roundedValue.toLocaleString()}
                <span className="block text-[9px] font-normal text-muted-foreground">{pricing.currency}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Remarks */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 mt-6">
          <div className="space-y-2">
            <Label className="font-bold text-[13px]">Any internal comments regarding selling price <span className="text-muted-foreground font-normal">(optional)</span></Label>
            <textarea 
              className="flex h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" 
              value={pricing.sellingPriceComments}
              onChange={e => setPricing({...pricing, sellingPriceComments: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <Label className="font-bold text-[13px]">Remarks for Agent/Customer <span className="text-muted-foreground font-normal">(optional)</span></Label>
            <div className="border border-input rounded-md overflow-hidden flex flex-col bg-background">
              {/* Rich Text Toolbar Mock */}
              <div className="bg-muted/40 border-b border-input flex items-center px-2 py-1.5 gap-2 text-muted-foreground">
                <span className="text-[12px] font-semibold px-2 py-1 bg-background border border-input rounded shadow-sm text-foreground">Write</span>
                <span className="text-[12px] px-2 py-1 hover:bg-background rounded cursor-pointer">Preview</span>
                <div className="flex-1"></div>
                <div className="flex gap-2 px-2 border-l border-input">
                  <span className="font-serif font-bold cursor-pointer hover:text-foreground">H</span>
                  <span className="font-bold cursor-pointer hover:text-foreground">B</span>
                  <span className="italic font-serif cursor-pointer hover:text-foreground">I</span>
                  <span className="cursor-pointer hover:text-foreground text-[14px]">🔗</span>
                </div>
              </div>
              <textarea 
                className="flex-1 min-h-[113px] w-full bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none resize-none" 
                placeholder="Any special remarks for the customer."
                value={pricing.customerRemarks}
                onChange={e => setPricing({...pricing, customerRemarks: e.target.value})}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">These remarks will be shared with the customer.</p>
          </div>
        </div>

        {/* 6. Preview Package Price */}
        <div className="border border-blue-200 bg-blue-50/50 dark:bg-blue-950/20 dark:border-blue-900 rounded-lg p-6 shadow-sm relative overflow-hidden mt-8">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl"></div>
          <div className="flex items-start gap-4 relative z-10">
            <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
              <span className="font-bold text-[20px]">₹</span>
            </div>
            <div className="space-y-4">
              <div>
                <h2 className="text-[20px] font-bold text-foreground">Preview Final Package Price</h2>
                <p className="text-[13px] text-muted-foreground">Here are the final prices for this quote.</p>
              </div>
              
              <div>
                <div className="flex items-end gap-2">
                  <span className="text-[24px] font-medium text-muted-foreground uppercase tracking-wider">{pricing.currency}</span>
                  <span className="text-[42px] font-extrabold leading-none text-foreground">{calcs.roundedValue.toLocaleString()}</span>
                </div>
                <p className="text-[13px] font-bold mt-2 text-foreground/80">
                  GST: {pricing.gstEnabled ? `Included (${pricing.gstPercent}%)` : 'Not Included'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 7. Action Buttons */}
        <div className="flex items-center gap-4 pt-4">
          <Button onClick={onSaveQuote} className="h-12 px-8 text-[15px] font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md">
            Save & Continue to Itinerary
          </Button>
          <Button variant="outline" onClick={onCancel} className="h-12 px-8 text-[15px] font-semibold">
            Cancel
          </Button>
        </div>
      </div>

    </div>
  );
}
