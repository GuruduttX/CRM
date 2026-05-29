"use client";

import { useState } from "react";
import { AppShell } from "@/components/crm/AppShell";
import { Topbar } from "@/components/crm/Topbar";
import { Button } from "@/components/ui/button";
import { Plus, LayoutTemplate, MoreVertical, Image as ImageIcon, CheckCircle2, ShieldAlert } from "lucide-react";
import { TemplateUploader } from "@/components/crm/TemplateUploader";
import { toast } from "sonner";

interface Template {
  id: string;
  name: string;
  category: string;
  tags: string[];
  status: "Active" | "Draft" | "Validation Failed";
  lastUpdated: string;
}

const INITIAL_TEMPLATES: Template[] = [
  { id: "spiritual-premium", name: "Spiritual Heritage", category: "Spiritual", tags: ["Spiritual", "Heritage"], status: "Active", lastUpdated: "2024-05-20" },
  { id: "romantic-luxury", name: "Romantic Honeymoon", category: "Honeymoon", tags: ["Romantic", "Luxury"], status: "Active", lastUpdated: "2024-05-18" },
  { id: "family-warm", name: "Family Warm", category: "Family", tags: ["Family", "Vibrant"], status: "Active", lastUpdated: "2024-05-15" },
  { id: "minimal-modern", name: "Modern Minimal", category: "Corporate", tags: ["Minimal", "Corporate"], status: "Active", lastUpdated: "2024-05-10" },
  { id: "luxury-dark", name: "Luxury Dark", category: "Luxury", tags: ["Luxury", "Premium"], status: "Active", lastUpdated: "2024-05-08" },
  { id: "royal-rajasthan", name: "Royal Rajasthan", category: "Heritage", tags: ["Royal", "Heritage"], status: "Draft", lastUpdated: "2024-05-25" },
  { id: "tropical-escape", name: "Tropical Escape", category: "Leisure", tags: ["Tropical", "Beaches"], status: "Active", lastUpdated: "2024-04-30" },
];

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>(INITIAL_TEMPLATES);
  const [isUploaderOpen, setIsUploaderOpen] = useState(false);

  const handleUploadComplete = (newTemplate: Template) => {
    setTemplates([newTemplate, ...templates]);
    toast.success(`${newTemplate.name} successfully validated and activated!`);
  };

  return (
    <AppShell title="Master Templates">
      <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
        <Topbar title="Template Management" />
        
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* Header */}
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Master Templates</h1>
                <p className="text-slate-500 text-sm mt-1">Manage, upload, and validate the presentation layers for itineraries.</p>
              </div>
              <Button onClick={() => setIsUploaderOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md">
                <Plus className="w-4 h-4 mr-2" /> Add Template Package
              </Button>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600"><LayoutTemplate className="w-6 h-6" /></div>
                <div><div className="text-2xl font-bold text-slate-900">{templates.length}</div><div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Templates</div></div>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600"><CheckCircle2 className="w-6 h-6" /></div>
                <div><div className="text-2xl font-bold text-slate-900">{templates.filter(t => t.status === "Active").length}</div><div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Active</div></div>
              </div>
            </div>

            {/* Templates Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4">Preview</th>
                      <th className="px-6 py-4">Template Details</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Tags</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {templates.map((tpl) => (
                      <tr key={tpl.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="w-20 h-14 bg-slate-100 rounded border border-slate-200 flex items-center justify-center text-slate-400">
                            <ImageIcon className="w-5 h-5 opacity-50" />
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-900">{tpl.name}</div>
                          <div className="text-xs text-slate-500 font-mono mt-0.5">ID: {tpl.id}</div>
                          <div className="text-[10px] text-slate-400 mt-1">Updated {tpl.lastUpdated}</div>
                        </td>
                        <td className="px-6 py-4 font-medium text-slate-700">{tpl.category}</td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {tpl.tags.map(tag => (
                              <span key={tag} className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {tpl.status === "Active" && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active</span>}
                          {tpl.status === "Draft" && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Draft</span>}
                          {tpl.status === "Validation Failed" && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200"><ShieldAlert className="w-3 h-3" /> Failed</span>}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-slate-400 hover:text-slate-900">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </main>

        <TemplateUploader 
          isOpen={isUploaderOpen} 
          onClose={() => setIsUploaderOpen(false)} 
          onUploadComplete={handleUploadComplete} 
        />
      </div>
    </AppShell>
  );
}
