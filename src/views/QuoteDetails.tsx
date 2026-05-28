"use client";

import { useParams, useRouter } from "next/navigation";
import { useLeads } from "@/lib/lead-context";
import { AppShell } from "@/components/crm/AppShell";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Share2, Download, Copy, Calendar, MapPin, Users, Building, Car, CheckCircle2, Clock } from "lucide-react";
import { useState } from "react";
import { ShareQuoteModal } from "@/components/crm/ShareQuoteModal";

const QuoteDetails = () => {
  const { id, quoteId } = useParams<{ id: string, quoteId: string }>();
  const router = useRouter();
  const { getLead } = useLeads();
  const lead = getLead(id || "");
  const quote = lead?.quotes?.find(q => q.id === quoteId);

  const [shareOpen, setShareOpen] = useState(false);

  if (!lead || !quote) return <div>Quote not found</div>;

  const isINR = quote.pricing.currency === "INR";
  const curr = isINR ? "₹" : "$";

  return (
    <AppShell title={`Quote: ${quote.id}`} subtitle={`For ${quote.customerDetails.name} · ${quote.tripDetails.destination}`}>
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => router.push(`/leads/${lead.id}`)} className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm font-medium">
          <ArrowLeft className="h-4 w-4" /> Back to Lead
        </button>
        <div className="flex gap-2">
          <Button variant="outline" className="bg-background"><Copy className="w-4 h-4 mr-2"/> Duplicate</Button>
          <Button onClick={() => setShareOpen(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground"><Share2 className="w-4 h-4 mr-2"/> Share Quote</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          
          {/* Top Summary Banner */}
          <div className="card-surface p-6 bg-gradient-to-r from-accent/10 to-transparent border-l-4 border-l-accent overflow-hidden relative">
            <div className="absolute right-0 top-0 opacity-5 pointer-events-none">
              <MapPin className="w-48 h-48 -mt-10 -mr-10" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative z-10">
              <div className="space-y-1">
                <div className="text-[11px] uppercase text-muted-foreground font-semibold flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5"/> Destination</div>
                <div className="font-semibold text-[15px]">{quote.tripDetails.destination}</div>
              </div>
              <div className="space-y-1">
                <div className="text-[11px] uppercase text-muted-foreground font-semibold flex items-center gap-1.5"><Clock className="w-3.5 h-3.5"/> Duration</div>
                <div className="font-semibold text-[15px]">{quote.tripDetails.totalNights}N / {quote.tripDetails.totalDays}D</div>
              </div>
              <div className="space-y-1">
                <div className="text-[11px] uppercase text-muted-foreground font-semibold flex items-center gap-1.5"><Users className="w-3.5 h-3.5"/> Pax</div>
                <div className="font-semibold text-[15px]">{quote.travellers.adults} Adults {quote.travellers.children > 0 && `, ${quote.travellers.children} Kids`}</div>
              </div>
              <div className="space-y-1">
                <div className="text-[11px] uppercase text-muted-foreground font-semibold flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5"/> Dates</div>
                <div className="font-semibold text-[15px]">{quote.tripDetails.startDate || "Flexible"}</div>
              </div>
            </div>
          </div>

          {/* Hotels & Transport Sections */}
          <div className="space-y-5">
            <div className="card-surface overflow-hidden">
              <div className="px-5 py-3 border-b border-border bg-secondary/30 font-semibold flex items-center gap-2"><Building className="w-4 h-4 text-accent"/> Accommodations</div>
              <div className="divide-y divide-border/50">
                {quote.services.hotels.map(h => (
                  <div key={h.id} className="p-4 grid grid-cols-2 md:grid-cols-5 gap-4 items-center">
                    <div className="col-span-2 space-y-0.5">
                      <div className="font-semibold text-[14px]">{h.name}</div>
                      <div className="text-[12px] text-muted-foreground">{h.city} · {h.stars} Category</div>
                    </div>
                    <div className="text-center text-[13px]"><span className="text-muted-foreground block text-[11px] uppercase">Nights</span>{h.nights} Nights</div>
                    <div className="text-center text-[13px]"><span className="text-muted-foreground block text-[11px] uppercase">Room</span>{h.roomType}</div>
                    <div className="text-right text-[13px]"><span className="text-muted-foreground block text-[11px] uppercase">Meal Plan</span>{h.mealPlan}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-surface overflow-hidden">
              <div className="px-5 py-3 border-b border-border bg-secondary/30 font-semibold flex items-center gap-2"><Car className="w-4 h-4 text-accent"/> Transportation</div>
              <div className="divide-y divide-border/50">
                {quote.services.transports.map(t => (
                  <div key={t.id} className="p-4 flex justify-between items-center">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-[14px]">{t.cabType}</div>
                      <div className="text-[12px] text-muted-foreground">{t.serviceType}</div>
                    </div>
                    <div className="text-right text-[13px]"><span className="text-muted-foreground block text-[11px] uppercase">Service Days</span>{t.serviceDays} Days</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Day Wise Itinerary */}
          <div className="card-surface overflow-hidden">
             <div className="px-5 py-3 border-b border-border bg-secondary/30 font-semibold flex items-center gap-2"><Calendar className="w-4 h-4 text-accent"/> Day-wise Itinerary</div>
             <div className="p-5 space-y-6">
                {quote.itinerary.days.map((day) => (
                  <div key={day.id} className="flex gap-4">
                    <div className="flex flex-col items-center mt-1">
                      <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center font-bold">{day.dayNumber}</div>
                      <div className="w-px h-full bg-border mt-2"></div>
                    </div>
                    <div className="pb-6">
                      <h4 className="font-bold text-[15px] mb-2">{day.title}</h4>
                      <p className="text-[13px] leading-relaxed text-muted-foreground whitespace-pre-line">{day.description}</p>
                    </div>
                  </div>
                ))}
             </div>
          </div>

        </div>

        {/* Right Sidebar - Pricing & Customer info */}
        <div className="space-y-6">
          <div className="card-surface p-5 space-y-4 border-t-4 border-t-emerald-500">
            <h3 className="font-bold text-[16px] border-b border-border/50 pb-2 flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500"/> Pricing Details</h3>
            <div className="space-y-2.5 text-[14px]">
              <div className="flex justify-between text-muted-foreground"><span>Total Cost Price</span><span>{curr}{quote.pricing.totals.costPrice.toLocaleString()}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>GST ({quote.pricing.gstPercent}%)</span><span>{curr}{quote.pricing.totals.gst.toLocaleString()}</span></div>
              <div className="pt-3 mt-1 border-t border-border flex justify-between font-bold text-[18px]">
                <span>Total Package</span>
                <span className="text-emerald-600">{curr}{quote.pricing.totals.sellingPrice.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="card-surface p-5 space-y-4">
            <h3 className="font-bold text-[15px] border-b border-border/50 pb-2">Customer Details</h3>
            <div className="space-y-3 text-[13px]">
              <div><span className="text-muted-foreground block text-[11px] uppercase">Name</span><span className="font-medium">{quote.customerDetails.name}</span></div>
              <div><span className="text-muted-foreground block text-[11px] uppercase">Phone</span><span className="font-medium">{quote.customerDetails.phone}</span></div>
              <div><span className="text-muted-foreground block text-[11px] uppercase">Email</span><span className="font-medium">{quote.customerDetails.email || "—"}</span></div>
              <div><span className="text-muted-foreground block text-[11px] uppercase">City</span><span className="font-medium">{quote.customerDetails.city || "—"}</span></div>
            </div>
          </div>
        </div>
      </div>

      <ShareQuoteModal open={shareOpen} onOpenChange={setShareOpen} quote={quote} leadName={lead.name} />
      
      {/* Hidden Div for PDF Generation */}
      <div id="quote-pdf-content" style={{ display: 'none', padding: '40px', fontFamily: 'sans-serif', color: '#1a1a1a', backgroundColor: '#ffffff' }}>
         <div style={{ borderBottom: '2px solid #ea580c', paddingBottom: '20px', marginBottom: '30px' }}>
            <h1 style={{ color: '#ea580c', margin: 0 }}>EXPERIENCE MY INDIA</h1>
            <p style={{ margin: '5px 0 0 0', color: '#666' }}>Your Premium Travel Partner</p>
         </div>

         <h2 style={{ fontSize: '24px', marginBottom: '10px' }}>Travel Quotation</h2>
         <p><b>Prepared For:</b> {quote.customerDetails.name}</p>
         <p><b>Destination:</b> {quote.tripDetails.destination} ({quote.tripDetails.totalNights}N / {quote.tripDetails.totalDays}D)</p>

         <h3 style={{ borderBottom: '1px solid #ccc', marginTop: '30px', paddingBottom: '5px' }}>Pricing Summary</h3>
         <p><b>Total Package Cost:</b> {curr}{quote.pricing.totals.sellingPrice.toLocaleString()} (Including GST)</p>
         
         <h3 style={{ borderBottom: '1px solid #ccc', marginTop: '30px', paddingBottom: '5px' }}>Accommodations</h3>
         <ul>
           {quote.services.hotels.map(h => <li key={h.id} style={{marginBottom: '8px'}}><b>{h.name}</b> ({h.stars}) - {h.nights} Nights - {h.roomType} - {h.mealPlan}</li>)}
         </ul>

         <h3 style={{ borderBottom: '1px solid #ccc', marginTop: '30px', paddingBottom: '5px' }}>Itinerary</h3>
         {quote.itinerary.days.map(d => (
            <div key={d.id} style={{marginBottom: '20px'}}>
              <h4 style={{ margin: '0 0 5px 0', color: '#ea580c' }}>Day {d.dayNumber}: {d.title}</h4>
              <p style={{ margin: 0, color: '#444', fontSize: '14px', lineHeight: '1.5', whiteSpace: 'pre-line' }}>{d.description}</p>
            </div>
         ))}

         <h3 style={{ borderBottom: '1px solid #ccc', marginTop: '30px', paddingBottom: '5px' }}>Terms & Conditions</h3>
         <p style={{ whiteSpace: 'pre-line', fontSize: '12px', color: '#666' }}>{quote.itinerary.terms}</p>
      </div>
    </AppShell>
  );
};

export default QuoteDetails;
