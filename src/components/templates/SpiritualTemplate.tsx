import React from "react";
import { Quote } from "@/lib/crm-data";
import { EditableText } from "@/components/crm/studio/EditableText";
import { Office } from "@/lib/cms/offices";

interface Props {
  quote: Quote;
  isStudio?: boolean;
  onUpdate?: (newQuote: Quote) => void;
}

export function SpiritualTemplate({ quote, isStudio, onUpdate }: Props) {
  // Safe updater for EditableText
  const updateQuote = (updater: (draft: Quote) => void) => {
    if (!isStudio || !onUpdate) return;
    const newQuote = JSON.parse(JSON.stringify(quote));
    updater(newQuote);
    onUpdate(newQuote);
  };

  const getDynamicHero = () => {
    const heroBlock = quote.editableItinerary?.blocks.find((b: any) => b.type === "HeroBanner");
    if (heroBlock?.data?.heroImage) return heroBlock.data.heroImage;
    return "https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=2574&auto=format&fit=crop";
  };

  const footerBlock = quote.editableItinerary?.blocks.find((b: any) => b.type === "Footer");
  const office: Office | null = footerBlock?.data?.office || null;
  const blocks = quote.editableItinerary?.blocks.sort((a: any, b: any) => a.order - b.order) || [];

  return (
    <div className="w-[210mm] min-h-[297mm] mx-auto bg-[#FDF8F5] text-amber-950 font-serif relative overflow-hidden shadow-xl print:shadow-none print:m-0 print:w-auto z-0">
      
      {/* GLOBAL WATERMARK */}
      <div className="fixed inset-0 z-[-1] pointer-events-none flex items-center justify-center overflow-hidden opacity-[0.08] print:opacity-[0.1]">
        <img src="/logo.webp" alt="Experience My India Watermark" className="w-[120%] max-w-4xl transform -rotate-45 object-contain" />
      </div>

      <div className="print:pb-[150px]">
        {blocks.filter((b: any) => b.isVisible).map((block: any) => {
          switch (block.type) {
            case "HeroBanner":
              return (
                <div key="hero" className="relative h-[297mm] w-full flex flex-col items-center justify-center p-16 text-center" style={{ pageBreakAfter: 'always' }}>
                  <div className="absolute inset-4 border-2 border-amber-600/30 rounded-full z-0"></div>
                  <div className="absolute inset-8 border border-amber-600/20 rounded-full z-0"></div>
                  
                  <div className="relative z-10 bg-[#FDF8F5]/90 backdrop-blur-sm p-12 rounded-full border border-amber-500/30 shadow-2xl shadow-amber-900/10 max-w-2xl w-full aspect-square flex flex-col items-center justify-center">
                    <div className="text-amber-600 font-sans tracking-[0.3em] text-sm uppercase mb-6 flex items-center gap-4">
                      <span className="w-8 h-px bg-amber-600/50"></span>
                      <EditableText 
                        readOnly={!isStudio}
                        value={`${quote.tripDetails.totalNights} Nights / ${quote.tripDetails.totalDays} Days`} 
                        onChange={() => {}} 
                      />
                      <span className="w-8 h-px bg-amber-600/50"></span>
                    </div>
                    
                    <h1 className="text-6xl font-bold text-amber-950 leading-tight mb-6">
                      <EditableText 
                        readOnly={!isStudio}
                        value={quote.tripDetails.destination} 
                        onChange={v => updateQuote(q => q.tripDetails.destination = v)} 
                      />
                    </h1>
                    
                    <div className="text-xl italic text-amber-800">
                      Curated exclusively for <br/>
                      <span className="font-semibold text-2xl mt-2 block">
                        <EditableText 
                          readOnly={!isStudio}
                          value={quote.customerDetails.name} 
                          onChange={v => updateQuote(q => q.customerDetails.name = v)} 
                        />
                      </span>
                    </div>
                  </div>
                  
                  {/* Decorative background image masked */}
                  <div className="absolute bottom-0 left-0 right-0 h-64 overflow-hidden mask-image-gradient">
                     <img src={getDynamicHero()} className="w-full h-full object-cover opacity-20" />
                  </div>
                </div>
              );

            case "Pricing":
              return (
                <div key="pricing" className="p-16" style={{ pageBreakInside: 'avoid' }}>
                  <div className="border-t-2 border-b-2 border-amber-600/20 py-8 text-center bg-white/50">
                    <h2 className="text-amber-800 font-sans tracking-[0.2em] text-sm uppercase mb-4">Investment Summary</h2>
                    <div className="text-5xl font-bold text-amber-950 mb-2">
                      {quote.pricing.currency} {quote.pricing.totals.sellingPrice.toLocaleString()}
                    </div>
                    <div className="text-sm text-amber-700/80 italic">Inclusive of {quote.pricing.gstPercent}% GST</div>
                  </div>
                </div>
              );

            case "Hotels":
              return (
                <div key="hotels" className="p-16 space-y-8" style={{ pageBreakInside: 'avoid' }}>
                  <div className="text-center mb-10">
                    <h2 className="text-3xl font-bold text-amber-950">Sacred Stays</h2>
                    <div className="w-16 h-1 bg-amber-500/40 mx-auto mt-4 rounded-full"></div>
                  </div>
                  <div className="grid grid-cols-2 gap-8">
                    {quote.services.hotels.map((h: any) => (
                      <div key={h.id} className="bg-white rounded-xl shadow-lg shadow-amber-900/5 p-6 border border-amber-500/10 flex flex-col">
                        <div className="flex-1">
                          <h4 className="font-bold text-xl text-amber-900 mb-2">
                            <EditableText readOnly={!isStudio} value={h.name} onChange={v => {
                              updateQuote(q => {
                                const hotel = q.services.hotels.find((x: any) => x.id === h.id);
                                if (hotel) hotel.name = v;
                              });
                            }} />
                          </h4>
                          <p className="text-sm text-amber-700/80 mb-4">{h.city} &middot; {h.stars}</p>
                        </div>
                        <div className="border-t border-amber-600/10 pt-4 mt-auto">
                          <div className="font-semibold text-amber-950">{h.stayNights.length} Nights</div>
                          <div className="text-sm text-amber-800/70">{h.roomType} &middot; {h.mealPlan}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );

            case "DayTimeline":
              return (
                <div key="timeline" className="p-16" style={{ pageBreakBefore: 'always' }}>
                  <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-amber-950">The Divine Journey</h2>
                    <div className="w-16 h-1 bg-amber-500/40 mx-auto mt-4 rounded-full"></div>
                  </div>
                  
                  <div className="space-y-12">
                    {quote.itinerary.days.map((day: any) => (
                      <div key={day.id} className="relative pl-12" style={{ pageBreakInside: 'avoid' }}>
                        {/* Custom Timeline line and dot */}
                        <div className="absolute left-[15px] top-0 bottom-[-48px] w-0.5 bg-amber-600/20 last:bottom-0"></div>
                        <div className="absolute left-0 top-1 w-8 h-8 rounded-full bg-[#FDF8F5] border-2 border-amber-500 flex items-center justify-center text-amber-700 font-bold text-sm shadow-md z-10">
                          {day.dayNumber}
                        </div>
                        
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-amber-600/5">
                          <h3 className="text-2xl font-bold text-amber-900 mb-3">{day.title}</h3>
                          <p className="text-lg text-amber-950/80 leading-relaxed font-sans">{day.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );

            case "Footer":
              return (
                <div key="footer" className="mt-auto bg-amber-950 text-orange-50 pt-12 pb-8 px-16 print:fixed print:bottom-0 print:left-0 print:w-full print:z-50" style={{ pageBreakInside: 'avoid' }}>
                  <div className="grid grid-cols-3 gap-8 mb-8 border-b border-orange-200/20 pb-8">
                    {/* Head Office */}
                    <div>
                      <div className="bg-[#FDF8F5] px-4 py-3 rounded mb-5 inline-block shadow-md">
                        <div className="text-amber-950 font-bold text-lg leading-none tracking-widest font-sans">
                          EXPERIENCE<br/><span className="text-amber-600">MY INDIA</span>
                        </div>
                      </div>
                      <p className="opacity-80 text-xs mb-5 font-serif italic">Creating Spiritual Memories, One Journey at a Time.</p>
                      <div className="text-[11px] opacity-70 space-y-1.5 font-sans">
                        <div className="font-bold text-orange-200 mb-2 uppercase tracking-widest text-[10px]">Head Office</div>
                        <div>123 Heritage Avenue, New Delhi, India</div>
                        <div>+91 98765 43210</div>
                      </div>
                    </div>
                    
                    {/* Regional Branch */}
                    <div>
                      {office && (
                        <div className="text-[11px] opacity-70 space-y-1.5 font-sans">
                          <div className="font-bold text-orange-200 mb-3 uppercase tracking-widest text-[10px]">Regional Branch</div>
                          <div className="font-bold text-amber-400 text-sm mb-2">{office.name}</div>
                          <div>{office.address}</div>
                          <div>{office.phone}</div>
                        </div>
                      )}
                    </div>
                    
                    {/* Connect */}
                    <div>
                      <div className="font-bold text-orange-200 mb-4 uppercase tracking-widest text-[10px] font-sans">Connect With Us</div>
                      <div className="space-y-3 text-[11px] opacity-80 font-sans">
                        <a href="#" className="flex items-center gap-3 hover:text-amber-400 transition-colors">@experiencemyindia</a>
                        <a href="#" className="flex items-center gap-3 hover:text-amber-400 transition-colors">experiencemyindia.com</a>
                        <a href="#" className="flex items-center gap-3 hover:text-amber-400 transition-colors">namaste@experiencemyindia.com</a>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center text-[10px] opacity-50 font-sans tracking-widest uppercase">
                    <div>© {new Date().getFullYear()} Experience My India.</div>
                    <div className="flex gap-4">
                      <span>24x7 Support</span>
                      <span>Verified Partner</span>
                    </div>
                  </div>
                </div>
              );
            default:
              return null;
          }
        })}
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .mask-image-gradient {
          mask-image: linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%);
          -webkit-mask-image: linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%);
        }
      `}} />
    </div>
  );
}
