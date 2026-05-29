"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X, UploadCloud, FileArchive, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface TemplateUploaderProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadComplete: (template: any) => void;
}

export function TemplateUploader({ isOpen, onClose, onUploadComplete }: TemplateUploaderProps) {
  const [step, setStep] = useState<"idle" | "uploading" | "validating" | "success">("idle");
  const [progress, setProgress] = useState(0);

  if (!isOpen) return null;

  const handleSimulatedUpload = () => {
    setStep("uploading");
    let p = 0;
    const interval = setInterval(() => {
      p += 15;
      if (p >= 100) {
        clearInterval(interval);
        setStep("validating");
        setTimeout(() => {
          setStep("success");
          setTimeout(() => {
            onUploadComplete({
              id: `custom-template-${Date.now()}`,
              name: "New Custom Template",
              category: "Custom",
              tags: ["Custom", "New"],
              status: "Active",
              lastUpdated: new Date().toISOString().split('T')[0]
            });
            setStep("idle");
            setProgress(0);
            onClose();
          }, 1500);
        }, 2000);
      }
      setProgress(Math.min(p, 100));
    }, 200);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Upload Template Package</h2>
            <p className="text-xs text-slate-500 mt-0.5">Upload a .zip containing template.tsx, styles.css, config.json</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors disabled:opacity-50" disabled={step === "uploading" || step === "validating"}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8">
          
          {step === "idle" && (
            <div 
              className="border-2 border-dashed border-indigo-200 rounded-xl bg-indigo-50/30 hover:bg-indigo-50/60 transition-colors flex flex-col items-center justify-center py-12 px-6 cursor-pointer group"
              onClick={handleSimulatedUpload}
            >
              <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center text-indigo-500 mb-4 group-hover:scale-110 transition-transform">
                <UploadCloud className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Click to upload or drag and drop</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4 text-center">ZIP file containing standard template structure (max 10MB)</p>
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 pointer-events-none">Select Package</Button>
            </div>
          )}

          {step === "uploading" && (
            <div className="py-8 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center shrink-0">
                  <FileArchive className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between text-sm font-medium mb-1.5">
                    <span className="text-slate-900">Uploading package...</span>
                    <span className="text-blue-600">{progress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full transition-all duration-200 ease-out" style={{ width: `${progress}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === "validating" && (
            <div className="py-8 space-y-4">
              <h3 className="text-center text-slate-900 font-semibold mb-6 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                Validating Template Package
              </h3>
              <div className="space-y-3 max-w-sm mx-auto">
                <div className="flex items-center gap-3 text-sm text-slate-600"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Checking file structure...</div>
                <div className="flex items-center gap-3 text-sm text-slate-600"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Validating config.json schema...</div>
                <div className="flex items-center gap-3 text-sm text-slate-600"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Verifying React components...</div>
                <div className="flex items-center gap-3 text-sm text-slate-600 animate-pulse"><Loader2 className="w-4 h-4 text-indigo-400 animate-spin" /> Compiling CSS...</div>
              </div>
            </div>
          )}

          {step === "success" && (
            <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2 animate-in zoom-in spin-in-12 duration-500">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Template Validated!</h3>
              <p className="text-sm text-slate-500">The template has been successfully added to your registry.</p>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
