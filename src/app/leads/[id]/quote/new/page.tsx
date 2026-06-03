"use client";

import { useEffect, useState } from "react";
import QuoteBuilder from "@/views/QuoteBuilder";
import { AppShell } from "@/components/crm/AppShell";
import { ArrowRight, FileText, Search, Map, Plus, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NewQuotePage() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
  const [showBuilder, setShowBuilder] = useState(false);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await fetch("/api/quotes");
        const data = await res.json();
        if (data.quotes) {
          setTemplates(data.quotes);
        }
      } catch (e) {
        console.error("Failed to fetch templates", e);
      } finally {
        setLoading(false);
      }
    };
    fetchTemplates();
  }, []);

  const handleDeleteTemplate = async (templateId: string) => {
    if (!confirm("Are you sure you want to delete this template?")) return;
    
    try {
      const res = await fetch(`/api/quotes?id=${templateId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setTemplates(prev => prev.filter(t => t._id !== templateId));
      } else {
        alert("Failed to delete template");
      }
    } catch (e) {
      console.error("Error deleting template:", e);
      alert("Error deleting template");
    }
  };

  const filteredTemplates = templates.filter(t => 
    t.destination?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.quote_id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (showBuilder) {
    return <QuoteBuilder initialTemplateData={selectedTemplate?.data} globalTemplateId={selectedTemplate?._id} />;
  }

  return (
    <AppShell title="Quote Templates" subtitle="Start from scratch or select a previously saved itinerary">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-[28px] font-bold text-slate-900 tracking-tight mb-1">Quote Templates</h1>
            <p className="text-sm text-slate-500">Select a pre-configured itinerary or start from a blank slate.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative w-[280px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input 
                type="text"
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
              />
            </div>
            <Button onClick={() => setShowBuilder(true)} className="bg-blue-600 text-white hover:bg-blue-700 shadow-sm rounded-lg px-6 h-[42px] font-medium transition-colors">
              <Plus className="h-4 w-4 mr-2" /> Start from Scratch
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 text-accent animate-spin mb-4" />
            <p className="text-slate-500 font-medium">Loading templates library...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((template) => (
              <div key={template._id} className="bg-white border border-slate-200/60 rounded-xl shadow-sm hover:shadow-md hover:border-blue-200 transition-all duration-200 flex flex-col h-full group">
                
                {/* Card Header without Image */}
                <div className="relative p-6 bg-gradient-to-br from-blue-50/50 to-slate-50 border-b border-slate-100 rounded-t-xl">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="inline-flex px-2 py-0.5 rounded-md bg-blue-100/50 text-blue-700 text-[10px] font-bold tracking-widest uppercase mb-3 border border-blue-200/50">
                        Template
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 line-clamp-1 mb-1">{template.destination}</h3>
                      <div className="text-[13px] text-slate-500 font-medium flex items-center gap-1.5">
                        <span>{template.nights}N / {template.days}D</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTemplate(template._id);
                        }}
                        className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete Template"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Package Est.</div>
                    <div className="text-lg font-black text-slate-900">₹{template.totalCost.toLocaleString('en-IN')}</div>
                  </div>
                </div>
                
                {/* Valuable Snapshot Data */}
                <div className="p-5 flex-1 bg-white">
                  <div className="space-y-4">
                    {/* Hotels info */}
                    {template.data?.services?.hotels?.length > 0 && (
                      <div className="flex items-start gap-3">
                        <div className="h-7 w-7 rounded-full bg-slate-50 text-slate-500 flex items-center justify-center shrink-0 border border-slate-100">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                        </div>
                        <div className="pt-0.5">
                          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Accommodations</div>
                          <div className="text-[13px] text-slate-700 font-medium leading-snug">
                            {template.data.services.hotels.map((h:any) => `${h.name} (${h.stars}★)`).join(', ')}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Transport & Flights info */}
                    {(template.data?.services?.transports?.length > 0 || template.data?.services?.flights?.length > 0) && (
                      <div className="flex items-start gap-3">
                        <div className="h-7 w-7 rounded-full bg-slate-50 text-slate-500 flex items-center justify-center shrink-0 border border-slate-100">
                          {template.data?.services?.flights?.length > 0 ? (
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          ) : (
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
                          )}
                        </div>
                        <div className="pt-0.5">
                          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Travel & Logistics</div>
                          <div className="text-[13px] text-slate-700 font-medium leading-snug">
                            {[
                              ...(template.data?.services?.flights?.length > 0 ? ["Roundtrip Flights"] : []),
                              ...(template.data?.services?.transports?.map((t:any) => t.serviceType) || [])
                            ].join(' • ')}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Key Highlights */}
                    {template.data?.itinerary?.inclusions?.length > 0 && (
                      <div className="flex items-start gap-3">
                        <div className="h-7 w-7 rounded-full bg-slate-50 text-slate-500 flex items-center justify-center shrink-0 border border-slate-100">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" /></svg>
                        </div>
                        <div className="pt-0.5 w-full">
                          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Package Highlights</div>
                          <div className="flex flex-wrap gap-1.5">
                            {template.data.itinerary.inclusions.slice(0, 3).map((inc: string, idx: number) => (
                              <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-slate-50 text-slate-600 border border-slate-200">
                                {inc}
                              </span>
                            ))}
                            {template.data.itinerary.inclusions.length > 3 && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-50 text-slate-400 border border-slate-100">
                                +{template.data.itinerary.inclusions.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-6 pt-4 mt-auto">
                  <button 
                    onClick={() => {
                      setSelectedTemplate(template);
                      setShowBuilder(true);
                    }}
                    className="w-full bg-slate-900 text-white font-medium text-sm py-2.5 rounded-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 group-hover:bg-blue-600"
                  >
                    Use Template <ArrowRight className="h-4 w-4 opacity-70" />
                  </button>
                </div>
              </div>
            ))}

            {filteredTemplates.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white border border-slate-200 border-dashed rounded-2xl">
                <FileText className="h-12 w-12 text-slate-300 mb-4" />
                <h3 className="text-lg font-bold text-slate-900">No Templates Found</h3>
                <p className="text-sm text-slate-500 mt-1 max-w-md text-center">
                  You haven't saved any quotes to the global library yet, or your search didn't match any destinations. Click "Start from Scratch" to create your first quote.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
