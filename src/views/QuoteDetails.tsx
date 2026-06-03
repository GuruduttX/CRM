"use client";

import { useParams, useRouter } from "next/navigation";
import { useLeads } from "@/lib/lead-context";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Share2, MoreVertical, Edit2, Calendar, Hotel, Car, Plane, Info, Plus, LayoutTemplate } from "lucide-react";
import { useState } from "react";
import { ShareQuoteModal } from "@/components/crm/ShareQuoteModal";

const Accordion = ({ title, children, defaultOpen = true, empty = false, emptyMessage = "" }: any) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="mb-8">
      <button 
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 font-bold text-[18px] w-full text-left focus:outline-none mb-4"
      >
        {open ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
        {title}
      </button>
      {open && (
        <div className="pl-7">
          {empty ? (
            <div className="text-[13px] text-muted-foreground py-2">
              <p>{emptyMessage}</p>
            </div>
          ) : children}
        </div>
      )}
    </div>
  );
};

export default function QuoteDetails() {
  const { id, quoteId } = useParams<{ id: string, quoteId: string }>();
  const router = useRouter();
  const { getLead } = useLeads();
  const lead = getLead(id || "");
  const quote = lead?.quotes?.find(q => q.id === quoteId);
  const [shareOpen, setShareOpen] = useState(false);

  const getHotelPrice = (h: any) => h.pricing?.totalPrice ?? h.pricingDetails.reduce((a: number, p: any) => a + p.roomPrice * h.occupancy.noOfRooms + p.awebPrice * h.occupancy.aweb + p.cwebPrice * h.occupancy.cweb + p.cnbPrice * h.occupancy.cnb, 0);
  const getFlightPrice = (f: any) => f.pricing?.totalPrice ?? f.costPrice;
  const getTransportPrice = (t: any) => t.pricing.reduce((a: number, b: any) => a + (b.totalPrice ?? (b.given * b.qty)), 0);
  const getExtraPrice = (ex: any) => ex.pricing?.totalPrice ?? ex.totalPrice;

  if (!lead || !quote) return <div>Quote not found</div>;

  const isINR = quote.pricing.currency === "INR";
  const curr = isINR ? "INR" : quote.pricing.currency;

  const startDateStrShort = quote.tripDetails.startDate ? new Date(quote.tripDetails.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'N/A';
  const startDateStrLong = quote.tripDetails.startDate ? new Date(quote.tripDetails.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Flexible';
  const paxStr = `${quote.travellers.adults} Adults${quote.travellers.children > 0 ? `, ${quote.travellers.children} Kids` : ''}`;

  return (
    <div className="min-h-screen bg-white">
      {/* Top Navbar */}
      <div className="border-b border-border bg-white sticky top-0 z-40">
        <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center gap-6">
          <div className="flex text-sm font-semibold text-muted-foreground gap-2">
            <span className="hover:text-foreground cursor-pointer" onClick={() => router.push(`/leads/${lead.id}`)}>Trip Details</span>
            <span>›</span>
            <span className="text-foreground">Quotes</span>
            <span>›</span>
            <span className="text-foreground">Quote {quote.id}</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-8 flex flex-col md:flex-row gap-8 items-start relative">
        
        {/* LEFT SIDEBAR: Sticky Trip Summary Card */}
        <div className="w-full md:w-[200px] shrink-0 sticky top-24">
          <div className="border-l-4 border-l-blue-600 pl-4 py-1">
            <div className="text-[28px] font-bold text-blue-700 tracking-tight leading-none mb-2">
              {quote.pricing.totals.sellingPrice.toLocaleString()}
            </div>
            <div className="text-[13px] font-semibold text-muted-foreground flex items-center gap-1.5 flex-wrap">
              <span>{startDateStrShort}</span>
              <span>•</span>
              <span>{quote.tripDetails.totalDays}D</span>
              <span>•</span>
              <span>{quote.travellers.adults}A</span>
            </div>
            <div className="text-[10px] text-muted-foreground/60 mt-3">12 minutes ago</div>
          </div>
        </div>

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 w-full pb-32">
          
          {/* HEADER SECTION */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-muted-foreground text-[14px]">Package Quote Price</span>
                <Edit2 className="w-3.5 h-3.5 text-muted-foreground cursor-pointer hover:text-foreground" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-blue-500 font-bold text-[24px]">{curr} {quote.pricing.totals.sellingPrice.toLocaleString()}</span>
                {quote.pricing.gstEnabled && <span className="text-foreground font-bold text-[14px]">(inc.{quote.pricing.gstPercent}% GST)</span>}
                <span className="text-muted-foreground font-medium text-[20px]">/</span>
                <span className="text-muted-foreground font-medium text-[16px]">{curr} {quote.pricing.totals.costPrice.toLocaleString()} <span className="text-[13px] font-normal">(cost price)</span></span>
              </div>
              <div className="text-[12px] text-muted-foreground font-medium">Created 12 minutes ago by Khushi</div>
              <div className="flex gap-2 items-center pt-1">
                <span className="px-2.5 py-1 bg-muted/50 border border-border text-foreground text-[12px] font-bold rounded">Latest Quote</span>
              </div>
              <div className="pt-2">
                <Button variant="outline" className="text-blue-600 border-blue-200 bg-blue-50 hover:bg-blue-100 font-bold text-[13px] h-8 px-3">Convert using Quote</Button>
              </div>
            </div>

            <div className="flex gap-2">
              <Button className="bg-purple-600 hover:bg-purple-700 text-white h-9 font-bold px-4 flex items-center gap-2 shadow-sm" onClick={() => router.push(`/leads/${lead.id}/quote/${quoteId}/studio`)}>
                <LayoutTemplate className="w-4 h-4"/> Open Studio
              </Button>
              <Button variant="outline" className="bg-blue-600 text-white hover:bg-blue-700 h-9 font-bold px-4" onClick={() => router.push(`/leads/${lead.id}/quote/${quoteId}/edit`)}>Edit Quote</Button>
              <Button variant="outline" className="text-blue-600 border-blue-200 h-9 font-bold px-4 flex items-center gap-2" onClick={() => setShareOpen(true)}><Share2 className="w-4 h-4"/> Share</Button>
              <Button variant="outline" className="w-9 h-9 p-0 border-border"><MoreVertical className="w-4 h-4 text-muted-foreground"/></Button>
            </div>
          </div>

          {/* TRIP INFO BAR */}
          <div className="border border-border rounded-lg p-3.5 flex items-center gap-2 text-[14px] font-semibold text-foreground bg-white mb-10 shadow-sm">
            <Calendar className="w-4 h-4 text-muted-foreground ml-2 mr-1" />
            {startDateStrLong} for {quote.tripDetails.totalDays} Days <span className="text-muted-foreground mx-1">•</span> {paxStr}
          </div>

          <h2 className="font-bold text-[20px] mb-6">Services</h2>

          {/* ACCOMMODATION SUMMARY TABLE */}
          {quote.services.hotels.length > 0 && (
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600"><Hotel className="w-4 h-4"/></div>
                <h3 className="font-bold text-[16px]">Accommodation</h3>
              </div>
              <div className="border border-border rounded-lg overflow-hidden bg-white shadow-sm">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-muted/30 border-b border-border">
                    <tr>
                      <th className="px-5 py-3 font-bold">Night</th>
                      <th className="px-5 py-3 font-bold">Hotel</th>
                      <th className="px-5 py-3 font-bold">Meal</th>
                      <th className="px-5 py-3 font-bold">Rooms</th>
                      <th className="px-5 py-3 font-bold text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {quote.services.hotels.map(h => {
                      const hInclusions = quote.services.hotelInclusions?.filter(hi => hi.hotelId === h.id) || [];
                      const inclusionsPrice = hInclusions.reduce((sum, hi) => sum + (hi.totalPrice || 0), 0);
                      const baseHotelPrice = getHotelPrice(h) + (h.pricing?.markup || 0);
                      const totalWithInclusions = baseHotelPrice + inclusionsPrice;

                      return (
                      <tr key={h.id}>
                        <td className="px-5 py-4 align-top">
                          <div className="font-bold text-[14px] mb-0.5">Night {h.stayNights.map((n: string) => n.replace(/night_/i, '').replace(/night\s*/i, '').trim()).join(', ')}</div>
                          <div className="text-muted-foreground text-[12px]">{startDateStrShort}</div>
                        </td>
                        <td className="px-5 py-4 align-top">
                          <div className="font-bold text-[14px] mb-0.5">{h.name}</div>
                          <div className="text-muted-foreground text-[12px]">{h.city}, {h.stars} Star</div>
                        </td>
                        <td className="px-5 py-4 align-top font-medium">{h.mealPlan}</td>
                        <td className="px-5 py-4 align-top">
                          <div className="font-bold text-[13px] mb-0.5">{h.occupancy.noOfRooms} {h.roomType}</div>
                          <div className="text-muted-foreground text-[12px]">{quote.travellers.adults + quote.travellers.children} Pax</div>
                          {hInclusions.length > 0 && (
                            <div className="text-[12px] mt-2 text-emerald-600 font-semibold">
                              + {hInclusions.map(hi => hi.service).join(', ')}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4 align-top text-right">
                          <div className="font-bold text-[13px]">{curr} {totalWithInclusions.toLocaleString()}</div>
                          <div className="text-muted-foreground text-[11px] mt-1">
                            {baseHotelPrice.toLocaleString()} (Room)
                            {hInclusions.length > 0 && ` + ${inclusionsPrice.toLocaleString()} (Ext.)`}
                          </div>
                        </td>
                      </tr>
                    )})}
                  </tbody>
                </table>
                <div className="bg-muted/10 border-t border-border px-5 py-3 flex justify-end items-center">
                  <div className="bg-muted/30 border border-border rounded px-4 py-1.5 font-bold text-[14px]">
                    Total: <span className="text-[12px] font-normal text-muted-foreground ml-1">{curr}</span> {quote.pricing.totals.hotel.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* FLIGHTS SUMMARY TABLE */}
          {quote.services.flights.length > 0 && (
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600"><Plane className="w-4 h-4"/></div>
                <h3 className="font-bold text-[16px]">Flights</h3>
              </div>
              <div className="border border-border rounded-lg overflow-hidden bg-white shadow-sm">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-muted/30 border-b border-border">
                    <tr>
                      <th className="px-5 py-3 font-bold">Route</th>
                      <th className="px-5 py-3 font-bold">Airline/No</th>
                      <th className="px-5 py-3 font-bold">Timings</th>
                      <th className="px-5 py-3 font-bold">Class</th>
                      <th className="px-5 py-3 font-bold text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {quote.services.flights.map(f => (
                      <tr key={f.id}>
                        <td className="px-5 py-4 align-top">
                          <div className="font-bold text-[14px] mb-0.5">{f.segments[0].title}</div>
                        </td>
                        <td className="px-5 py-4 align-top">
                          {f.segments[0].hops.map((hop, hi) => (
                             <div key={hi} className="font-bold text-[13px] mb-1">{hop.airline} {hop.flightNumber}</div>
                          ))}
                        </td>
                        <td className="px-5 py-4 align-top">
                          {f.segments[0].hops.map((hop, hi) => (
                            <div key={hi} className="text-muted-foreground text-[12px] mb-1">
                              {hop.departureTime ? new Date(hop.departureTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'TBA'} - 
                              {hop.arrivalTime ? new Date(hop.arrivalTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'TBA'}
                            </div>
                          ))}
                        </td>
                        <td className="px-5 py-4 align-top font-medium">{f.travelClass}</td>
                        <td className="px-5 py-4 align-top text-right font-bold">{curr} {(getFlightPrice(f) + (f.pricing?.markup || 0)).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TRANSPORTATION SUMMARY TABLE */}
          {(quote.services.transports.length > 0 || (quote.services.extraTransports && quote.services.extraTransports.length > 0)) && (
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600"><Car className="w-4 h-4"/></div>
                <h3 className="font-bold text-[16px]">Transportation</h3>
              </div>
              <div className="border border-border rounded-lg overflow-hidden bg-white shadow-sm">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-muted/30 border-b border-border">
                    <tr>
                      <th className="px-5 py-3 font-bold">Vehicle / Service</th>
                      <th className="px-5 py-3 font-bold">Route / Details</th>
                      <th className="px-5 py-3 font-bold">Days</th>
                      <th className="px-5 py-3 font-bold text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {quote.services.transports.map((t: any, i: number) => (
                      <tr key={`t-${i}`}>
                        <td className="px-5 py-4 align-top font-bold text-[14px]">{t.pricing.map((p: any) => `${p.qty}x ${p.type}`).join(', ')}</td>
                        <td className="px-5 py-4 align-top font-medium">{t.serviceLocations} <span className="text-muted-foreground ml-1">({t.serviceType})</span></td>
                        <td className="px-5 py-4 align-top text-muted-foreground">{t.days.map((d: any) => d.replace('day_', 'D')).join(', ')}</td>
                        <td className="px-5 py-4 align-top text-right font-bold">{curr} {(getTransportPrice(t) + t.pricing.reduce((a: number, b: any) => a + (b.markup || 0), 0)).toLocaleString()}</td>
                      </tr>
                    ))}
                    {quote.services.extraTransports?.map((ext: any, i: number) => (
                      <tr key={`ext-${i}`} className="bg-emerald-50/20">
                        <td className="px-5 py-4 align-top font-bold text-[14px] text-emerald-700">{ext.service}</td>
                        <td className="px-5 py-4 align-top text-muted-foreground text-[13px]">{ext.comments || '--'}</td>
                        <td className="px-5 py-4 align-top font-medium">{ext.day?.replace('day_', 'Day ') || '--'}</td>
                        <td className="px-5 py-4 align-top text-right font-bold text-emerald-700">{curr} {(ext.totalPrice || 0).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* EXTRAS SUMMARY TABLE */}
          {quote.services.extras.length > 0 && (
            <div className="mb-14">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center text-amber-600"><Info className="w-4 h-4"/></div>
                <h3 className="font-bold text-[16px]">Extras</h3>
              </div>
              <div className="border border-border rounded-lg overflow-hidden bg-white shadow-sm">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-muted/30 border-b border-border">
                    <tr>
                      <th className="px-5 py-3 font-bold">Service</th>
                      <th className="px-5 py-3 font-bold">Date</th>
                      <th className="px-5 py-3 font-bold">Comments</th>
                      <th className="px-5 py-3 font-bold text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {quote.services.extras.map((ex, i) => (
                      <tr key={i}>
                        <td className="px-5 py-4 align-top font-bold text-[14px]">{ex.serviceName}</td>
                        <td className="px-5 py-4 align-top font-medium">Day {ex.dateId.replace('night_', '').replace('day_', '')}</td>
                        <td className="px-5 py-4 align-top text-muted-foreground">{ex.comments || '--'}</td>
                        <td className="px-5 py-4 align-top text-right font-bold">{curr} {(getExtraPrice(ex) + (ex.pricing?.markup || 0)).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* INCLUSIONS / EXCLUSIONS ACCORDION */}
          <Accordion 
            title="Inclusions/Exclusions" 
            empty={!quote.itinerary?.inclusions?.length && !quote.itinerary?.exclusions?.length} 
            emptyMessage="No inclusions/exclusions added"
            defaultOpen={true}
          >
            {(quote.itinerary?.inclusions?.length > 0 || quote.itinerary?.exclusions?.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-[14px]">
                {quote.itinerary?.inclusions?.length > 0 && (
                  <div>
                    <h4 className="font-bold mb-3 border-b border-border pb-2">Included</h4>
                    <ul className="space-y-2">
                      {quote.itinerary.inclusions.map((inc, i) => (
                        <li key={i} className="flex gap-2 items-start"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></div>{inc}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {quote.itinerary?.exclusions?.length > 0 && (
                  <div>
                    <h4 className="font-bold mb-3 border-b border-border pb-2">Excluded</h4>
                    <ul className="space-y-2 mb-3 text-muted-foreground">
                      {quote.itinerary.exclusions.map((exc, i) => (
                        <li key={i} className="flex gap-2 items-start"><div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0"></div>{exc}</li>
                      ))}
                    </ul>
                    <p className="text-[12px] font-bold text-orange-600 mt-4">Anything not mentioned in the inclusions is excluded.</p>
                  </div>
                )}
              </div>
            )}
          </Accordion>

          {/* DAY-WISE SCHEDULE ACCORDION */}
          <Accordion 
            title="Day-wise Schedule" 
            empty={!quote.itinerary?.days?.length} 
            emptyMessage="Day-wise schedule not provided"
            defaultOpen={true}
          >
            {quote.itinerary?.days?.length > 0 && (
              <div className="space-y-6">
                {quote.itinerary.days.map((day) => (
                  <div key={day.id} className="flex gap-6 border border-border rounded-lg p-5 bg-white shadow-sm">
                    <div className="w-[100px] shrink-0 border-r border-border pr-4 text-center">
                      <div className="text-[14px] font-bold text-blue-600 mb-1">{day.dayNumber}{day.dayNumber===1?'st':day.dayNumber===2?'nd':day.dayNumber===3?'rd':'th'} Day</div>
                      <div className="text-[11px] font-semibold text-foreground">{day.weekday}</div>
                      <div className="text-[13px] font-bold text-foreground">{day.date.split(' ').slice(0,2).join(' ')}</div>
                    </div>
                    <div>
                      <h4 className="font-bold text-[16px] mb-2">{day.title || 'Itinerary Schedule'}</h4>
                      <div className="text-[13px] leading-relaxed text-muted-foreground whitespace-pre-line">{day.description || 'No description provided.'}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Accordion>


          
        </div>
      </div>
      
      <ShareQuoteModal open={shareOpen} onOpenChange={setShareOpen} quote={quote} leadName={lead.name} leadId={lead.id} />
    </div>
  );
}
