"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLeads } from "@/lib/lead-context";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save, Download, LayoutTemplate, GripVertical, Settings2, Plus, Type, Image as ImageIcon, Palette, Wand2, Sparkles, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { EditableText } from "@/components/crm/studio/EditableText";
import { Quote } from "@/lib/crm-data";
import { TEMPLATE_METADATA, FONT_OPTIONS, TEMPLATES } from "@/pdf-templates";
import { generateItineraryDefaults } from "@/lib/auto-picker";
import dynamic from "next/dynamic";

const PDFViewer = dynamic(
  () => import("@react-pdf/renderer").then((mod) => mod.PDFViewer),
  { ssr: false, loading: () => <div className="text-zinc-500 flex h-full items-center justify-center font-medium">Loading Live PDF Preview...</div> }
);

export default function StudioPage() {
  const { id, quoteId } = useParams<{ id: string, quoteId: string }>();
  const router = useRouter();
  const { getLead, updateQuote } = useLeads();
  
  const lead = getLead(id || "");
  const quote = lead?.quotes?.find(q => q.id === quoteId);
  
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [selectedFont, setSelectedFont] = useState<string>('default');
  const [aiDefaults, setAiDefaults] = useState<any>(null);

  // Initialize editable state
  const [editableQuote, setEditableQuote] = useState<Quote | null>(null);

  useEffect(() => {
    if (quote && !editableQuote) {
      if (!quote.editableItinerary) {
        // Auto-Initialize (Async)
        generateItineraryDefaults(quote).then(aiDefaults => {
          setAiDefaults(aiDefaults);
          setEditableQuote({
            ...quote,
            editableItinerary: {
              theme: "Luxury Dark",
              version: 1,
              customNotes: "",
              templateKey: aiDefaults.templateKey,
              blocks: [
                { id: "hero", type: "HeroBanner", isVisible: true, order: 1, data: { heading: aiDefaults.generatedTitle, subtitle: aiDefaults.subtitle, heroImage: aiDefaults.heroImageUrl } },
                { id: "overview", type: "Overview", isVisible: true, order: 2 },
                { id: "pricing", type: "Pricing", isVisible: true, order: 3 },
                { id: "timeline", type: "DayTimeline", isVisible: true, order: 4 },
                { id: "hotels", type: "Hotels", isVisible: true, order: 5 },
                { id: "footer", type: "Footer", isVisible: true, order: 6, data: { office: aiDefaults.office } },
              ]
            }
          });
          setSelectedTemplate(aiDefaults.templateKey);
        }).catch(err => {
          console.error("Failed to initialize Auto Defaults", err);
          toast.error("Failed to initialize system defaults");
        });
      } else {
        setEditableQuote(JSON.parse(JSON.stringify(quote)));
        if (quote.editableItinerary?.templateKey) setSelectedTemplate(quote.editableItinerary.templateKey);
        if (quote.editableItinerary?.fontKey) setSelectedFont(quote.editableItinerary.fontKey);
      }
    }
  }, [quote, editableQuote]);

  if (!lead || !quote || !editableQuote) return <div className="p-10 text-center">Loading Studio...</div>;

  const handleSave = () => {
    setIsSaving(true);
    const quoteToSave = {
      ...editableQuote,
      editableItinerary: {
        ...editableQuote.editableItinerary!,
        templateKey: selectedTemplate || undefined,
        fontKey: selectedFont,
      }
    };
    updateQuote(lead.id, editableQuote.id, quoteToSave as Quote);
    setTimeout(() => {
      setIsSaving(false);
      toast.success("Itinerary saved successfully!");
    }, 600);
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    toast.info("Generating high-quality PDF...");
    try {
      const res = await fetch('/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quote: editableQuote,
          templateKey: selectedTemplate,
          fontKey: selectedFont,
        }),
      });

      if (!res.ok) throw new Error(await res.text());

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
      console.error('PDF export failed', err);
      toast.error("Error generating PDF. Check server logs.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleGenerateTheme = async () => {
    setIsGenerating(true);
    
    try {
      const aiDefaults = await generateItineraryDefaults(editableQuote || quote);
      setAiDefaults(aiDefaults);
      setSelectedTemplate(aiDefaults.templateKey);
      
      // Update the editable quote with the newly generated defaults
      const newBlocks = [...(editableQuote?.editableItinerary?.blocks || [])];
      
      const heroIdx = newBlocks.findIndex(b => b.type === "HeroBanner");
      if (heroIdx !== -1) {
        newBlocks[heroIdx] = { 
          ...newBlocks[heroIdx], 
          data: { 
            ...newBlocks[heroIdx].data, 
            heading: aiDefaults.generatedTitle, 
            subtitle: aiDefaults.subtitle, 
            heroImage: aiDefaults.heroImageUrl 
          } 
        };
      }

      const footerIdx = newBlocks.findIndex(b => b.type === "Footer");
      if (footerIdx !== -1) {
        newBlocks[footerIdx] = {
          ...newBlocks[footerIdx],
          data: {
            ...newBlocks[footerIdx].data,
            office: aiDefaults.office
          }
        };
      }

      setEditableQuote(prev => prev ? {
        ...prev,
        editableItinerary: {
          ...prev.editableItinerary!,
          templateKey: aiDefaults.templateKey,
          blocks: newBlocks
        }
      } : prev);

      const metadata = TEMPLATE_METADATA.find(t => t.key === aiDefaults.templateKey);
      toast.success(`System Masterpiece Applied: ${metadata?.label || aiDefaults.templateKey}`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate theme");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-zinc-950 text-zinc-300 font-sans overflow-hidden">
      {/* Top Navbar */}
      <header className="h-14 shrink-0 bg-zinc-900 border-b border-white/10 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push(`/leads/${lead.id}/quote/${quoteId}`)} className="text-zinc-400 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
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
            
            {/* Theme Picker */}
            <div className="mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">Theme Picker</h3>
              <div className="bg-purple-900/20 border border-purple-500/30 p-4 rounded-lg space-y-3">
                <Button 
                  className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold shadow-[0_0_15px_rgba(147,51,234,0.3)] transition-all" 
                  onClick={handleGenerateTheme}
                  disabled={isGenerating}
                >
                  {isGenerating ? "Analyzing..." : "Generate Theme"}
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" className="bg-zinc-800/50 border-white/10 text-xs text-zinc-300 hover:bg-zinc-800"><RefreshCcw className="w-3 h-3 mr-1.5"/> Regenerate</Button>
                  <Button variant="outline" size="sm" className="bg-zinc-800/50 border-white/10 text-xs text-zinc-300 hover:bg-zinc-800"><Palette className="w-3 h-3 mr-1.5"/> Auto Style</Button>
                </div>
              </div>
            </div>

            {/* Template Picker */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><LayoutTemplate className="w-3.5 h-3.5" /> Template Layout</h3>
              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => setSelectedTemplate(null)}
                  className={`px-3 py-2.5 text-[13px] font-medium rounded-md border text-left transition-all flex items-center justify-between ${selectedTemplate === null ? 'bg-purple-500/10 border-purple-500/50 text-purple-400' : 'bg-zinc-800/50 border-white/5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300'}`}
                >
                  Auto (System picks best match)
                  {selectedTemplate === null && <div className="w-2 h-2 rounded-full bg-purple-500" />}
                </button>
                {TEMPLATE_METADATA.map(t => (
                  <button 
                    key={t.key}
                    onClick={() => setSelectedTemplate(t.key)}
                    className={`px-3 py-2.5 text-[13px] font-medium rounded-md border text-left transition-all flex items-center justify-between ${selectedTemplate === t.key ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-zinc-800/50 border-white/5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300'}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full border border-white/20" style={{ backgroundColor: t.previewColor }} />
                      <div className="flex flex-col">
                        <span>{t.label}</span>
                      </div>
                    </div>
                    {selectedTemplate === t.key && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Font Picker */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><Type className="w-3.5 h-3.5" /> Typography</h3>
              <select
                value={selectedFont}
                onChange={(e) => setSelectedFont(e.target.value)}
                className="w-full bg-zinc-800/50 border border-white/10 text-zinc-300 text-[13px] rounded-md px-3 py-2 outline-none focus:border-emerald-500"
              >
                {FONT_OPTIONS.map(f => (
                  <option key={f.key} value={f.key}>{f.label} - {f.description}</option>
                ))}
              </select>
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

            {/* Hero Cover Customization */}
            <div className="space-y-4 pt-4 border-t border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><Type className="w-3.5 h-3.5" /> Cover Text & Color</h3>
              
              <div className="space-y-2">
                <label className="text-xs text-zinc-400 font-medium ml-1">Main Heading</label>
                <input 
                  type="text" 
                  placeholder="Custom Cover Heading (e.g. 3 DAYS VARANASI)"
                  className="w-full bg-zinc-800/50 border border-white/10 text-zinc-300 text-[13px] rounded-md px-3 py-2 outline-none focus:border-emerald-500 placeholder:text-zinc-600"
                  value={editableQuote.editableItinerary?.blocks?.find(b => b.type === 'HeroBanner')?.data?.heading || ''}
                  onChange={(e) => {
                      const newBlocks = [...editableQuote.editableItinerary!.blocks];
                      const heroIdx = newBlocks.findIndex(b => b.type === "HeroBanner");
                      if (heroIdx !== -1) {
                        newBlocks[heroIdx] = { ...newBlocks[heroIdx], data: { ...newBlocks[heroIdx].data, heading: e.target.value } };
                        setEditableQuote({...editableQuote, editableItinerary: {...editableQuote.editableItinerary!, blocks: newBlocks}});
                      }
                  }}
                />
                <div className="flex flex-wrap gap-2 mt-2">
                   {['#F4D068', '#FFFFFF', '#6B1A1A', '#1A1A1A', '#FF9933', '#10B981', '#3B82F6', '#8B5CF6', '#F43F5E'].map(color => (
                      <button 
                         key={color}
                         className={`w-6 h-6 rounded-full border-2 transition-transform ${editableQuote.editableItinerary?.blocks?.find(b => b.type === 'HeroBanner')?.data?.headingColor === color ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:scale-110'}`}
                         style={{ backgroundColor: color }}
                         onClick={() => {
                            const newBlocks = [...editableQuote.editableItinerary!.blocks];
                            const heroIdx = newBlocks.findIndex(b => b.type === "HeroBanner");
                            if (heroIdx !== -1) {
                              newBlocks[heroIdx] = { ...newBlocks[heroIdx], data: { ...newBlocks[heroIdx].data, headingColor: color } };
                              setEditableQuote({...editableQuote, editableItinerary: {...editableQuote.editableItinerary!, blocks: newBlocks}});
                            }
                         }}
                      />
                   ))}
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <label className="text-xs text-zinc-400 font-medium ml-1">Subtitle</label>
                <input 
                  type="text" 
                  placeholder="✧ A Sacred Journey of the Soul ✧"
                  className="w-full bg-zinc-800/50 border border-white/10 text-zinc-300 text-[13px] rounded-md px-3 py-2 outline-none focus:border-emerald-500 placeholder:text-zinc-600"
                  value={editableQuote.editableItinerary?.blocks?.find(b => b.type === 'HeroBanner')?.data?.subtitle || ''}
                  onChange={(e) => {
                      const newBlocks = [...editableQuote.editableItinerary!.blocks];
                      const heroIdx = newBlocks.findIndex(b => b.type === "HeroBanner");
                      if (heroIdx !== -1) {
                        newBlocks[heroIdx] = { ...newBlocks[heroIdx], data: { ...newBlocks[heroIdx].data, subtitle: e.target.value } };
                        setEditableQuote({...editableQuote, editableItinerary: {...editableQuote.editableItinerary!, blocks: newBlocks}});
                      }
                  }}
                />
                <div className="flex flex-wrap gap-2 mt-2">
                   {['#F4D068', '#FFFFFF', '#6B1A1A', '#1A1A1A', '#FF9933', '#10B981', '#3B82F6', '#8B5CF6', '#F43F5E'].map(color => (
                      <button 
                         key={color}
                         className={`w-6 h-6 rounded-full border-2 transition-transform ${editableQuote.editableItinerary?.blocks?.find(b => b.type === 'HeroBanner')?.data?.subtitleColor === color ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:scale-110'}`}
                         style={{ backgroundColor: color }}
                         onClick={() => {
                            const newBlocks = [...editableQuote.editableItinerary!.blocks];
                            const heroIdx = newBlocks.findIndex(b => b.type === "HeroBanner");
                            if (heroIdx !== -1) {
                              newBlocks[heroIdx] = { ...newBlocks[heroIdx], data: { ...newBlocks[heroIdx].data, subtitleColor: color } };
                              setEditableQuote({...editableQuote, editableItinerary: {...editableQuote.editableItinerary!, blocks: newBlocks}});
                            }
                         }}
                      />
                   ))}
                </div>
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
            
            {/* Intro / Custom Notes */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><Type className="w-3.5 h-3.5" /> Intro / Custom Notes</h3>
              <textarea 
                className="w-full bg-zinc-800/50 border border-white/10 text-zinc-300 text-[13px] rounded-md px-3 py-2 outline-none focus:border-emerald-500 placeholder:text-zinc-600 min-h-[100px]"
                placeholder="Enter a custom intro paragraph for this itinerary..."
                value={editableQuote.editableItinerary?.customNotes || ''}
                onChange={(e) => {
                  setEditableQuote({
                    ...editableQuote, 
                    editableItinerary: {
                      ...editableQuote.editableItinerary!, 
                      customNotes: e.target.value 
                    }
                  });
                }}
              />
            </div>
            
            {/* Family Highlights */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><Sparkles className="w-3.5 h-3.5" /> Family Highlights</h3>
              <textarea 
                className="w-full bg-zinc-800/50 border border-white/10 text-zinc-300 text-[13px] rounded-md px-3 py-2 outline-none focus:border-emerald-500 placeholder:text-zinc-600 min-h-[80px]"
                placeholder="Enter trip highlights..."
                value={(editableQuote.editableItinerary as any)?.familyHighlights || ''}
                onChange={(e) => {
                  setEditableQuote({
                    ...editableQuote, 
                    editableItinerary: {
                      ...editableQuote.editableItinerary!, 
                      familyHighlights: e.target.value 
                    } as any
                  });
                }}
              />
            </div>

            {/* Travel Tips */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><Settings2 className="w-3.5 h-3.5" /> Travel Tips</h3>
              <textarea 
                className="w-full bg-zinc-800/50 border border-white/10 text-zinc-300 text-[13px] rounded-md px-3 py-2 outline-none focus:border-emerald-500 placeholder:text-zinc-600 min-h-[80px]"
                placeholder="Enter essential travel tips..."
                value={(editableQuote.editableItinerary as any)?.travelTips || ''}
                onChange={(e) => {
                  setEditableQuote({
                    ...editableQuote, 
                    editableItinerary: {
                      ...editableQuote.editableItinerary!, 
                      travelTips: e.target.value 
                    } as any
                  });
                }}
              />
            </div>

            {/* Beach Highlights */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><Sparkles className="w-3.5 h-3.5" /> Beach Highlights (Comma Separated)</h3>
              <textarea 
                className="w-full bg-zinc-800/50 border border-white/10 text-zinc-300 text-[13px] rounded-md px-3 py-2 outline-none focus:border-emerald-500 placeholder:text-zinc-600 min-h-[60px]"
                placeholder="White sand beaches, Island hopping, Sunset cruises..."
                value={(editableQuote.editableItinerary as any)?.beachHighlights || ''}
                onChange={(e) => {
                  setEditableQuote({
                    ...editableQuote, 
                    editableItinerary: {
                      ...editableQuote.editableItinerary!, 
                      beachHighlights: e.target.value 
                    } as any
                  });
                }}
              />
            </div>

            {/* Beach Activities */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2"><Sparkles className="w-3.5 h-3.5" /> Beach Experiences & Activities</h3>
              <textarea 
                className="w-full bg-zinc-800/50 border border-white/10 text-zinc-300 text-[13px] rounded-md px-3 py-2 outline-none focus:border-emerald-500 placeholder:text-zinc-600 min-h-[80px]"
                placeholder="Scuba diving, Snorkeling, Parasailing..."
                value={(editableQuote.editableItinerary as any)?.beachActivities || ''}
                onChange={(e) => {
                  setEditableQuote({
                    ...editableQuote, 
                    editableItinerary: {
                      ...editableQuote.editableItinerary!, 
                      beachActivities: e.target.value 
                    } as any
                  });
                }}
              />
            </div>

          </div>
        </aside>

        {/* Right Panel: Live PDF Preview */}
        <main className="flex-1 bg-zinc-950 overflow-y-auto p-8 flex justify-center items-center">
          <div className="w-full h-full max-w-4xl shadow-2xl overflow-hidden rounded-xl border border-white/10 bg-zinc-900 relative">
            <PDFViewer width="100%" height="100%" className="w-full h-full border-none">
              {(() => {
                // If a template is explicitly selected in state, use it. Otherwise, fallback to the system defaults or 'spiritual'.
                const activeKey = selectedTemplate || aiDefaults?.templateKey || 'spiritual';
                const Template = TEMPLATES[activeKey] || TEMPLATES['spiritual'];
                return <Template quote={editableQuote} fontKey={selectedFont} />;
              })()}
            </PDFViewer>
          </div>
        </main>
      </div>
    </div>
  );
}
