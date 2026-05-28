"use client";

import { AppShell } from "@/components/crm/AppShell";
import { sources } from "@/lib/crm-data";
import { useLeads } from "@/lib/lead-context";
import { RefreshCw, Plug, CheckCircle2 } from "lucide-react";

const Integrations = () => {
  const { leads } = useLeads();
  
  return (
    <AppShell title="Integrations" subtitle="Multi-CRM Data Integration · API Fetch · Source Tracking">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 card-surface">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border/70">
            <div className="flex items-center gap-2">
              <Plug className="h-4 w-4 text-muted-foreground" />
              <div className="text-[13px] font-semibold">Connected Sources</div>
            </div>
            <button className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[12px] font-medium text-primary-foreground hover:opacity-90">
              <Plug className="h-3.5 w-3.5" /> Add API Source
            </button>
          </div>

          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left font-medium px-4 py-2">Source</th>
                <th className="text-left font-medium px-3 py-2">API Endpoint</th>
                <th className="text-left font-medium px-3 py-2">Interval</th>
                <th className="text-left font-medium px-3 py-2">Sync</th>
                <th className="text-right font-medium px-3 py-2">Total Leads</th>
                <th className="text-left font-medium px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((s) => {
                const totalLeads = leads.filter(l => l.source === s.name).length;
                return (
                  <tr key={s.name} className="border-t border-border/60 hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-3 py-3 text-muted-foreground num text-[12px] truncate max-w-[200px]">{s.endpoint}</td>
                    <td className="px-3 py-3 num">{s.interval}</td>
                    <td className="px-3 py-3 text-muted-foreground num">{s.lastSync}</td>
                    <td className="px-3 py-3 text-right num font-bold text-slate-700">{totalLeads}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 text-[11.5px] ${s.status === "Connected" ? "text-success" : "text-info"}`}>
                        {s.status === "Connected"
                          ? <CheckCircle2 className="h-3.5 w-3.5" />
                          : <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                        {s.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="card-surface p-4">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">How API Fetch works</div>
          <ol className="mt-2 space-y-2 text-[12.5px] text-foreground/85">
            <li><span className="text-accent font-semibold mr-1.5">1</span> Existing CRMs expose an API endpoint, e.g. <code className="bg-muted rounded px-1.5 py-0.5 num text-[11.5px]">/api/leads</code></li>
            <li><span className="text-accent font-semibold mr-1.5">2</span> Centralized CRM fetches every 60s / 2 min</li>
            <li><span className="text-accent font-semibold mr-1.5">3</span> Lead cards are auto-created with source tagged</li>
            <li><span className="text-accent font-semibold mr-1.5">4</span> Source-wise performance is reported automatically</li>
          </ol>

          <div className="mt-5 rounded-md border border-border/70 bg-muted/40 p-3">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">Example payload</div>
            <pre className="text-[11.5px] leading-relaxed num overflow-auto">
{`GET https://oldcrm.com/api/leads
[
  {
    "name": "Rahul Sharma",
    "phone": "+91 98102 33445",
    "source": "Ayodhya CRM"
  }
]`}
            </pre>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default Integrations;
