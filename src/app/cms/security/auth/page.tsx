"use client";

import { RoleDashboardGate } from "@/components/crm/RoleDashboardGate";

export default function Page() {
  return (
    <RoleDashboardGate allowedRole="Admin / Owner">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Authentication Settings</h2>
          <p className="text-slate-500 mt-1">Manage Authentication Settings settings and data here.</p>
        </div>
        
        <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm text-center">
          <div className="text-slate-400 mb-2">🚧</div>
          <h3 className="text-lg font-medium text-slate-800">Module Under Construction</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            This module has been structurally provisioned in the new CMS architecture. Full implementation will be rolled out soon.
          </p>
        </div>
      </div>
    </RoleDashboardGate>
  );
}
