"use client";

import { RoleDashboardGate } from "@/components/crm/RoleDashboardGate";
import { LayoutDashboard } from "lucide-react";

export default function CmsDashboard() {
  return (
    <RoleDashboardGate allowedRole="Admin / Owner">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">CMS Dashboard</h2>
          <p className="text-slate-500 mt-1">Overview of your enterprise data and system status.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="h-10 w-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <LayoutDashboard className="h-5 w-5" />
            </div>
            <div className="text-2xl font-bold text-slate-800">Operational</div>
            <div className="text-sm text-slate-500 mt-1">All CMS modules are online and active.</div>
          </div>
        </div>
      </div>
    </RoleDashboardGate>
  );
}
