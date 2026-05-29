"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLeads } from "@/lib/lead-context";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save, Download, LayoutTemplate, GripVertical, Settings2, Plus, Type, Image as ImageIcon, Palette, Wand2, Sparkles, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { EditableText } from "@/components/crm/studio/EditableText";
import { Quote, getRegionalOffices } from "@/lib/crm-data";
import { SpiritualTemplate } from "@/components/templates/SpiritualTemplate";

export default function StudioPage() {
  const { id, quoteId } = useParams<{ id: string, quoteId: string }>();
  const router = useRouter();
  const { getLead, updateQuote } = useLeads();
  
  const lead = getLead(id || "");
  const quote = lead?.quotes?.find(q => q.id === quoteId);
  
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Initialize editable state
  const [editableQuote, setEditableQuote] = useState<Quote | null>(null);

  useEffect(() => {
    if (quote && !editableQuote) {
      if (!quote.editableItinerary) {
        // Initialize if first time
        setEditableQuote({
          ...quote,
          editableItinerary: {
            theme: "Luxury Dark",
            version: 1,
            customNotes: "",
            blocks: [
              { id: "hero", type: "HeroBanner", isVisible: true, order: 1 },
              { id: "overview", type: "Overview", isVisible: true, order: 2 },
              { id: "pricing", type: "Pricing", isVisible: true, order: 3 },
              { id: "timeline", type: "DayTimeline", isVisible: true, order: 4 },
              { id: "hotels", type: "Hotels", isVisible: true, order: 5 },
              { id: "footer", type: "Footer", isVisible: true, order: 6 },
            ]
          }
        });
      } else {
        setEditableQuote(JSON.parse(JSON.stringify(quote)));
      }
    }
  }, [quote]);

  if (!lead || !quote || !editableQuote) return <div className="p-10 text-center">Loading Studio...</div>;

  const handleSave = () => {
    setIsSaving(true);
    updateQuote(lead.id, editableQuote.id, editableQuote);
    setTimeout(() => {
      setIsSaving(false);
      toast.success("Itinerary saved successfully!");
    }, 600);
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    toast.info("Generating high-quality PDF...");
    // We will call the puppeteer API route here
    try {
      const res = await fetch(`/api/pdf?quoteId=${quote.id}&leadId=${lead.id}`);
      if (!res.ok) throw new Error("Failed to generate PDF");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${lead.name.replace(/\s+/g, '_')}_Itinerary.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("PDF Downloaded!");
    } catch (err) {
      console.error(err);
      toast.error("Error generating PDF. Check server logs.");
    }
    setIsExporting(false);
  };

  const themeClasses = {
    "Family Warm": "font-sans text-blue-900 bg-white",
    "Romantic Honeymoon": "font-serif text-rose-950 bg-rose-50/30",
    "Spiritual Heritage": "font-serif text-amber-950 bg-amber-50/30",
    "Luxury Dark": "font-playfair text-slate-100 bg-[#0f172a]",
    "Modern Minimal": "font-inter text-slate-800 bg-white",
  };

  const activeTheme = editableQuote.editableItinerary?.theme || "Modern Minimal";

  const getDynamicHero = () => {
    const heroBlock = editableQuote.editableItinerary?.blocks.find(b => b.type === "HeroBanner");
    if (heroBlock?.data?.heroImage) return heroBlock.data.heroImage;
    
    const dest = editableQuote.tripDetails.destination.toLowerCase();
    const theme = activeTheme;
    
    if (dest.includes("kashmir") || dest.includes("snow") || theme === "Romantic Honeymoon") return "https://images.unsplash.com/photo-1596895111956-bf1cf0599ce5?q=80&w=2574&auto=format&fit=crop";
    if (dest.includes("goa") || dest.includes("beach") || dest.includes("maldives")) return "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=2574&auto=format&fit=crop";
    if (dest.includes("dubai") || dest.includes("city") || theme === "Luxury Dark") return "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=2574&auto=format&fit=crop";
    if (theme === "Spiritual Heritage") return "https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=2574&auto=format&fit=crop";
    
    return "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=2574&auto=format&fit=crop";
  };

  const handleGenerateTheme = () => {
    setIsGenerating(true);
    toast.info("AI analyzing destination tags...", { duration: 2000 });
    setTimeout(() => {
      let selectedTheme: any = "Modern Minimal";
      if (quote.templateTags) {
        const { tripType, destinationMood, visualTone } = quote.templateTags;
        if (tripType === "Honeymoon" || visualTone === "Romantic") selectedTheme = "Romantic Honeymoon";
        else if (tripType === "Spiritual" || destinationMood === "Pilgrimage") selectedTheme = "Spiritual Heritage";
        else if (tripType === "Luxury" || visualTone === "Royal" || visualTone === "Premium") selectedTheme = "Luxury Dark";
        else if (tripType === "Family" || visualTone === "Vibrant") selectedTheme = "Family Warm";
      }
      setEditableQuote({...editableQuote, editableItinerary: {...editableQuote.editableItinerary!, theme: selectedTheme}});
      setIsGenerating(false);
      toast.success(`AI Selected Template: ${selectedTheme}`);
    }, 1500);
  };

  const renderBlock = (block: any) => {
    if (!block.isVisible) return null;
    switch (block.type) {
      case "HeroBanner":
        return (
          <div className="relative h-[400px] w-full overflow-hidden bg-slate-900 flex flex-col justify-end p-10 text-white">
            <img src={getDynamicHero()} className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay" />
            <div className="relative z-10 space-y-2">
              <div className="uppercase tracking-widest text-sm opacity-80 mb-4">{editableQuote.tripDetails.totalNights} Nights / {editableQuote.tripDetails.totalDays} Days</div>
              <h1 className="text-5xl font-bold leading-tight">
                <EditableText value={editableQuote.tripDetails.destination} onChange={v => setEditableQuote({...editableQuote, tripDetails: {...editableQuote.tripDetails, destination: v}})} />
              </h1>
              <div className="text-xl font-light opacity-90">Curated exclusively for <EditableText className="inline-block font-semibold" value={editableQuote.customerDetails.name} onChange={v => setEditableQuote({...editableQuote, customerDetails: {...editableQuote.customerDetails, name: v}})} /></div>
            </div>
          </div>
        );
      case "Pricing":
        return (
          <div className="p-10 space-y-6">
            <h2 className="text-2xl font-semibold border-b border-black/10 pb-2">Pricing Details</h2>
            <div className="bg-black/5 p-6 rounded-lg grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm uppercase tracking-wider opacity-60 font-semibold mb-1">Total Package Price</div>
                <div className="text-3xl font-bold">{editableQuote.pricing.currency} {editableQuote.pricing.totals.sellingPrice.toLocaleString()}</div>
              </div>
              <div className="text-right flex flex-col justify-center">
                <div className="text-sm opacity-70">Incl. {editableQuote.pricing.gstPercent}% GST</div>
              </div>
            </div>
          </div>
        );
      case "Hotels":
        return (
          <div className="p-10 space-y-6">
            <h2 className="text-2xl font-semibold border-b border-black/10 pb-2">Accommodations</h2>
            <div className="space-y-4">
              {editableQuote.services.hotels.map(h => (
                <div key={h.id} className="flex gap-4 items-center bg-white p-4 shadow-sm border border-black/5 rounded">
                  <div className="w-16 h-16 bg-slate-100 rounded flex items-center justify-center text-slate-400"><ImageIcon className="w-6 h-6"/></div>
                  <div className="flex-1">
                    <h4 className="font-bold text-lg"><EditableText value={h.name} onChange={() => {}} /></h4>
                    <p className="text-sm opacity-70">{h.city} · {h.stars}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{h.stayNights.length} Nights</div>
                    <div className="text-sm opacity-70">{h.roomType} · {h.mealPlan}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case "Footer":
        const offices = getRegionalOffices(editableQuote.tripDetails.destination);
        return (
          <div className="mt-auto bg-slate-900 text-white pt-10 pb-6 px-12 z-50">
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
      default:
        return (
          <div className="p-10 opacity-50 border-y border-dashed border-black/20 my-4 text-center">
            {block.type} Block Placeholder
          </div>
        );
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-zinc-950 text-zinc-300 font-sans overflow-hidden">
      {/* Top Navbar */}
      <header className="h-14 shrink-0 bg-zinc-900 border-b border-white/10 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push(`/leads/${lead.id}`)} className="text-zinc-400 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Lead
          </Button>
          <div className="h-4 w-px bg-white/10" />
          <div className="text-sm font-medium text-white flex items-center gap-2">
            <LayoutTemplate className="w-4 h-4 text-emerald-400" />
            Itinerary Studio
            <span className="text-xs bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded ml-2 font-mono">v{editableQuote.editableItinerary?.version}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSave} disabled={isSaving} className="bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-white">
            <Save className="w-4 h-4 mr-2" /> {isSaving ? "Saving..." : "Save Draft"}
          </Button>
          <Button size="sm" onClick={handleExportPDF} disabled={isExporting} className="bg-emerald-600 hover:bg-emerald-500 text-white">
            <Download className="w-4 h-4 mr-2" /> {isExporting ? "Generating PDF..." : "Export PDF"}
          </Button>
        </div>
      </header>

      {/* Main Studio Area */}
      <div className="flex-1 min-h-0 flex">
        {/* Left Panel: Controls */}
        <aside className="w-80 shrink-0 bg-zinc-900 border-r border-white/10 flex flex-col overflow-y-auto">
          <div className="p-5 space-y-6">
            
            {/* AI Theme Picker */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-purple-400" /> AI Theme Picker</h3>
              <div className="bg-purple-900/20 border border-purple-500/30 p-4 rounded-lg space-y-3">
                <Button 
                  className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold shadow-[0_0_15px_rgba(147,51,234,0.3)] transition-all" 
                  onClick={handleGenerateTheme}
                  disabled={isGenerating}
                >
                  {isGenerating ? "Analyzing..." : <><Wand2 className="w-4 h-4 mr-2" /> Generate Theme</>}
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" className="bg-zinc-800/50 border-white/10 text-xs text-zinc-300 hover:bg-zinc-800"><RefreshCcw className="w-3 h-3 mr-1.5"/> Regenerate</Button>
                  <Button variant="outline" size="sm" className="bg-zinc-800/50 border-white/10 text-xs text-zinc-300 hover:bg-zinc-800"><Palette className="w-3 h-3 mr-1.5"/> Auto Style</Button>
                </div>
              </div>
            </div>

            {/* Manual Theme Selector */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><LayoutTemplate className="w-3.5 h-3.5" /> Master Templates</h3>
              <div className="flex flex-col gap-2">
                {["Luxury Dark", "Romantic Honeymoon", "Spiritual Heritage", "Family Warm", "Modern Minimal"].map(t => (
                  <button 
                    key={t}
                    onClick={() => setEditableQuote({...editableQuote, editableItinerary: {...editableQuote.editableItinerary!, theme: t as any}})}
                    className={`px-3 py-2.5 text-[13px] font-medium rounded-md border text-left transition-all flex items-center justify-between ${activeTheme === t ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.1)]' : 'bg-zinc-800/50 border-white/5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300'}`}
                  >
                    {t}
                    {activeTheme === t && <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Block Reordering */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><LayoutTemplate className="w-3.5 h-3.5" /> Layout Blocks</h3>
              <div className="space-y-2">
                {editableQuote.editableItinerary?.blocks.sort((a,b) => a.order - b.order).map((block, idx) => (
                  <div key={block.id} className="flex items-center gap-3 bg-zinc-800/50 border border-white/5 p-2.5 rounded-md group hover:bg-zinc-800 transition-colors">
                    <GripVertical className="w-4 h-4 text-zinc-600 cursor-grab" />
                    <div className="flex-1 text-sm font-medium text-zinc-300">{block.type}</div>
                    <button 
                      className={`text-[11px] px-2 py-1 font-bold rounded transition-colors ${block.isVisible ? 'bg-zinc-700 text-white' : 'bg-zinc-900 text-zinc-600 line-through border border-white/5'}`}
                      onClick={() => {
                        const newBlocks = [...editableQuote.editableItinerary!.blocks];
                        newBlocks[idx].isVisible = !newBlocks[idx].isVisible;
                        setEditableQuote({...editableQuote, editableItinerary: {...editableQuote.editableItinerary!, blocks: newBlocks}});
                      }}
                    >
                      {block.isVisible ? 'Show' : 'Hide'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Image Selector */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><ImageIcon className="w-3.5 h-3.5" /> Hero Image</h3>
              <div className="grid grid-cols-3 gap-2">
                {[
                  "https://images.unsplash.com/photo-1596895111956-bf1cf0599ce5?q=80&w=800&auto=format&fit=crop",
                  "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=800&auto=format&fit=crop",
                  "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=800&auto=format&fit=crop",
                  "https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=800&auto=format&fit=crop",
                  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=800&auto=format&fit=crop",
                ].map((img, i) => (
                  <button 
                    key={i} 
                    className="aspect-video rounded border border-white/10 overflow-hidden hover:border-emerald-500 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    onClick={() => {
                      const newBlocks = [...editableQuote.editableItinerary!.blocks];
                      const heroIdx = newBlocks.findIndex(b => b.type === "HeroBanner");
                      if (heroIdx !== -1) {
                        newBlocks[heroIdx] = { ...newBlocks[heroIdx], data: { ...newBlocks[heroIdx].data, heroImage: img.replace("&w=800", "&w=2574") } };
                        setEditableQuote({...editableQuote, editableItinerary: {...editableQuote.editableItinerary!, blocks: newBlocks}});
                      }
                    }}
                  >
                    <img src={img} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

          </div>
        </aside>

        {/* Right Panel: Live Preview Canvas */}
        <main className="flex-1 bg-zinc-950 overflow-y-auto p-8 flex justify-center">
          
          {/* A4 Page Container */}
          {activeTheme === "Spiritual Heritage" ? (
            <SpiritualTemplate 
              quote={editableQuote} 
              isStudio={true} 
              onUpdate={(newQuote) => setEditableQuote(newQuote)} 
            />
          ) : (
            <div className="bg-white text-black shadow-2xl relative transition-all" style={{ width: '210mm', minHeight: '297mm' }}>
              
              {/* WATERMARK LAYER */}
              <div className="fixed inset-0 z-[-1] pointer-events-none flex items-center justify-center overflow-hidden opacity-[0.08]">
                <img src="/logo.webp" alt="Experience My India Watermark" className="w-[120%] max-w-4xl transform -rotate-45 object-contain" />
              </div>

              {/* The Document Content (Applies Theme Font) */}
              <div className={`w-full h-full flex flex-col ${themeClasses[activeTheme as keyof typeof themeClasses]}`}>
                {editableQuote.editableItinerary?.blocks.sort((a,b) => a.order - b.order).map(block => (
                  <div key={block.id} className="w-full relative group">
                    {renderBlock(block)}
                    
                    {/* Hover Controls for Block */}
                    {block.isVisible && (
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 text-white p-1 rounded shadow-lg flex gap-1 z-50">
                        <button className="p-1.5 hover:bg-white/20 rounded"><Settings2 className="w-3 h-3" /></button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

            </div>
          )}

        </main>
      </div>
    </div>
  );
}
