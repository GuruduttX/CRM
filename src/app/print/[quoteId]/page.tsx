"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Quote, Lead, getRegionalOffices } from "@/lib/crm-data";
import { SpiritualTemplate } from "@/components/templates/SpiritualTemplate";

export default function PrintLayout() {
  const { quoteId } = useParams<{ quoteId: string }>();
  const searchParams = useSearchParams();
  const leadId = searchParams.get("leadId");
  
  const [data, setData] = useState<{ quote: Quote, lead: Lead } | null>(null);

  useEffect(() => {
    // In a real app, fetch from DB. For local, we read from localStorage
    const savedLeadsStr = localStorage.getItem("crm_leads");
    if (savedLeadsStr) {
      const leads = JSON.parse(savedLeadsStr);
      const lead = leads.find((l: any) => l.id === leadId);
      if (lead) {
        const quote = lead.quotes?.find((q: any) => q.id === quoteId);
        if (quote) {
          setData({ lead, quote });
        }
      }
    }
  }, [quoteId, leadId]);

  if (!data) return <div className="p-10">Loading Print Data...</div>;

  const { quote, lead } = data;
  const theme = quote.editableItinerary?.theme || "Luxury";
  const blocks = quote.editableItinerary?.blocks.sort((a,b) => a.order - b.order) || [];

  const themeClasses = {
    Family: "font-sans text-blue-900 bg-white",
    Honeymoon: "font-serif text-rose-950 bg-rose-50",
    Spiritual: "font-serif text-amber-950 bg-amber-50",
    Luxury: "font-playfair text-slate-900 bg-[#FAFAFA]",
    Corporate: "font-inter text-slate-800 bg-white",
  };

  const offices = getRegionalOffices(quote.tripDetails.destination);

  const getDynamicHero = () => {
    const heroBlock = quote.editableItinerary?.blocks.find(b => b.type === "HeroBanner");
    if (heroBlock?.data?.heroImage) return heroBlock.data.heroImage;
    
    const dest = quote.tripDetails.destination.toLowerCase();
    
    if (dest.includes("kashmir") || dest.includes("snow") || theme === "Romantic Honeymoon") return "https://images.unsplash.com/photo-1596895111956-bf1cf0599ce5?q=80&w=2574&auto=format&fit=crop";
    if (dest.includes("goa") || dest.includes("beach") || dest.includes("maldives")) return "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=2574&auto=format&fit=crop";
    if (dest.includes("dubai") || dest.includes("city") || theme === "Luxury Dark") return "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=2574&auto=format&fit=crop";
    if (theme === "Spiritual Heritage") return "https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=2574&auto=format&fit=crop";
    
    return "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=2574&auto=format&fit=crop";
  };

  if (theme === "Spiritual Heritage") {
    return <SpiritualTemplate quote={quote} isStudio={false} />;
  }

  return (
    <div className={`w-[210mm] min-h-[297mm] mx-auto bg-white print:m-0 print:w-auto print:shadow-none shadow-xl flex flex-col relative z-0 ${themeClasses[theme as keyof typeof themeClasses]}`}>
      
      {/* WATERMARK LAYER */}
      <div className="fixed inset-0 z-[-1] pointer-events-none flex items-center justify-center overflow-hidden opacity-[0.08] print:opacity-[0.1]">
        <img src="/logo.webp" alt="Experience My India Watermark" className="w-[120%] max-w-4xl transform -rotate-45 object-contain" />
      </div>

      {/* Content wrapper with bottom padding so fixed footer doesn't overlap text */}
      <div className="print:pb-[150px]">
        {blocks.filter(b => b.isVisible).map(block => {
          switch(block.type) {
          case "HeroBanner":
            return (
              <div key="hero" className="relative h-[297mm] w-full overflow-hidden bg-slate-900 flex flex-col justify-end p-12 text-white" style={{ pageBreakAfter: 'always' }}>
                <img src={getDynamicHero()} className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay" />
                <div className="relative z-10 space-y-4">
                  <div className="uppercase tracking-widest text-lg opacity-80">{quote.tripDetails.totalNights} Nights / {quote.tripDetails.totalDays} Days</div>
                  <h1 className="text-7xl font-bold leading-tight">{quote.tripDetails.destination}</h1>
                  <p className="text-3xl font-light opacity-90">Curated exclusively for <span className="font-semibold">{quote.customerDetails.name}</span></p>
                </div>
              </div>
            );
          case "Pricing":
            return (
              <div key="pricing" className="p-12 space-y-6" style={{ pageBreakInside: 'avoid' }}>
                <h2 className="text-3xl font-semibold border-b border-black/10 pb-4">Pricing Details</h2>
                <div className="bg-black/5 p-8 rounded-lg grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-lg uppercase tracking-wider opacity-60 font-semibold mb-2">Total Package Price</div>
                    <div className="text-5xl font-bold">{quote.pricing.currency} {quote.pricing.totals.sellingPrice.toLocaleString()}</div>
                  </div>
                  <div className="text-right flex flex-col justify-center">
                    <div className="text-lg opacity-70">Incl. {quote.pricing.gstPercent}% GST</div>
                  </div>
                </div>
              </div>
            );
          case "Hotels":
            return (
              <div key="hotels" className="p-12 space-y-6" style={{ pageBreakInside: 'avoid' }}>
                <h2 className="text-3xl font-semibold border-b border-black/10 pb-4">Accommodations</h2>
                <div className="space-y-4">
                  {quote.services.hotels.map(h => (
                    <div key={h.id} className="flex gap-4 items-center bg-white p-6 shadow-sm border border-black/5 rounded">
                      <div className="flex-1">
                        <h4 className="font-bold text-2xl mb-1">{h.name}</h4>
                        <p className="text-lg opacity-70">{h.city} · {h.stars}</p>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-xl">{h.stayNights.length} Nights</div>
                        <div className="text-lg opacity-70">{h.roomType} · {h.mealPlan}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          case "DayTimeline":
            return (
              <div key="timeline" className="p-12 space-y-8" style={{ pageBreakBefore: 'always' }}>
                <h2 className="text-3xl font-semibold border-b border-black/10 pb-4">Itinerary</h2>
                <div className="space-y-8 border-l-2 border-black/20 pl-8 ml-4">
                  {quote.itinerary.days.map((day, idx) => (
                    <div key={day.id} className="relative" style={{ pageBreakInside: 'avoid' }}>
                      <div className="absolute -left-[45px] top-0 w-6 h-6 bg-black rounded-full text-white flex items-center justify-center text-xs font-bold">{day.dayNumber}</div>
                      <h3 className="text-2xl font-bold mb-2">{day.title}</h3>
                      <p className="text-lg opacity-80 leading-relaxed">{day.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          case "Footer":
            return (
              <div key="footer" className="mt-auto bg-slate-900 text-white pt-10 pb-6 px-12 print:fixed print:bottom-0 print:left-0 print:w-full print:z-50" style={{ pageBreakInside: 'avoid' }}>
                <div className="grid grid-cols-3 gap-8 mb-6 border-b border-white/20 pb-6">
                  {/* Column 1: Head Office */}
                  <div>
                    <div className="bg-white px-4 py-2 rounded mb-4 inline-block">
                      <div className="text-slate-900 font-bold text-lg leading-none tracking-widest">
                        EXPERIENCE<br/><span className="text-blue-700">MY INDIA</span>
                      </div>
                    </div>
                    <p className="opacity-70 text-[11px] mb-4">Creating Memories, One Journey at a Time.</p>
                    <div className="text-[10px] opacity-80 space-y-1">
                      <div className="font-bold text-white mb-1">Head Office</div>
                      <div>123 Luxury Avenue, New Delhi, India</div>
                      <div>+91 98765 43210</div>
                    </div>
                  </div>
                  
                  {/* Column 2: Regional Branch */}
                  <div>
                    {offices.length > 0 && (
                      <div className="text-[10px] opacity-80 space-y-1">
                        <div className="font-bold text-white mb-2 uppercase tracking-wider text-xs">Regional Branch</div>
                        <div className="font-bold text-emerald-400 mb-1">{offices[0].name}</div>
                        <div>{offices[0].address}</div>
                        <div>{offices[0].phone}</div>
                      </div>
                    )}
                  </div>
                  
                  {/* Column 3: Social & Contact */}
                  <div>
                    <div className="font-bold text-white mb-3 uppercase tracking-wider text-xs">Connect With Us</div>
                    <div className="space-y-2 text-[11px] opacity-90">
                      <a href="https://instagram.com" className="flex items-center gap-2 hover:text-emerald-400"><img src="https://cdn-icons-png.flaticon.com/512/174/174855.png" className="w-3.5 h-3.5 invert opacity-80" /> @experiencemyindia</a>
                      <a href="https://facebook.com" className="flex items-center gap-2 hover:text-emerald-400"><img src="https://cdn-icons-png.flaticon.com/512/124/124010.png" className="w-3.5 h-3.5 invert opacity-80" /> /experiencemyindia</a>
                      <a href="https://experiencemyindia.com" className="flex items-center gap-2 hover:text-emerald-400"><img src="https://cdn-icons-png.flaticon.com/512/1004/1004018.png" className="w-3.5 h-3.5 invert opacity-80" /> experiencemyindia.com</a>
                      <a href="mailto:hello@experiencemyindia.com" className="flex items-center gap-2 hover:text-emerald-400"><img src="https://cdn-icons-png.flaticon.com/512/732/732200.png" className="w-3.5 h-3.5 invert opacity-80" /> hello@experiencemyindia.com</a>
                    </div>
                  </div>
                </div>
                
                {/* Bottom Trust Strips */}
                <div className="flex justify-between items-center text-[9px] opacity-60 font-semibold tracking-wider uppercase">
                  <div className="flex items-center gap-6">
                    <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> 24x7 Support</span>
                    <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> Verified Partner</span>
                    <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span> Secure Payments</span>
                  </div>
                  <div>© {new Date().getFullYear()} Experience My India. All Rights Reserved.</div>
                </div>
              </div>
            );
          default: return null;
        }
      })}
      </div>
    </div>
  );
}
