import { AppShell } from "@/components/crm/AppShell";
import { useLeads } from "@/lib/lead-context";
import { StatCard } from "@/components/crm/StatCard";
import { BarChart3, PieChart, TrendingUp, Inbox, CheckCircle2, XCircle, AlertTriangle, MessageSquare } from "lucide-react";

const Reports = () => {
  const { leads } = useLeads();

  // 13. Reports Calculations
  const stats = {
    total: leads.length,
    confirmed: leads.filter(l => l.status === "CONFIRMED").length,
    lost: leads.filter(l => l.status === "LOST").length,
    overdue: leads.filter(l => l.slaMinutesLeft < 0).length,
  };

  const convRate = stats.total > 0 ? ((stats.confirmed / (stats.confirmed + stats.lost || 1)) * 100).toFixed(1) : "0";

  // Source-wise conversion report
  const sources = [...new Set(leads.map(l => l.source))];
  const sourceStats = sources.map(s => {
    const sLeads = leads.filter(l => l.source === s);
    const sConv = sLeads.filter(l => l.status === "CONFIRMED").length;
    return { name: s, count: sLeads.length, conv: sConv, rate: ((sConv / sLeads.length) * 100).toFixed(1) };
  });

  // Objection frequency report - Real dynamic count
  const objections = [
    "Price too high", "Not decided", "Comparing operators", "Budget issue", 
    "Family approval", "Safety concern", "No response", "Dates not fixed"
  ];
  const objectionStats = objections.map(o => ({
    name: o,
    count: leads.filter(l => l.objection === o).length
  })).sort((a, b) => b.count - a.count);

  return (
    <AppShell title="Advanced Reporting" subtitle="Detailed analytics · Conversion reports · Audit logs">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Overall Conversion" value={`${convRate}%`} tone="success" icon={<TrendingUp className="h-4 w-4" />} />
        <StatCard label="Total Leads" value={stats.total} tone="info" icon={<Inbox className="h-4 w-4" />} />
        <StatCard label="Confirmed" value={stats.confirmed} tone="success" icon={<CheckCircle2 className="h-4 w-4" />} />
        <StatCard label="Lost Analysis" value={stats.lost} tone="danger" icon={<XCircle className="h-4 w-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Source-wise Report */}
        <div className="card-surface">
          <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2">
            <PieChart className="h-4 w-4 text-muted-foreground" />
            <div className="text-[13px] font-semibold">Source-wise Conversion Report</div>
          </div>
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-[11px] uppercase text-muted-foreground border-b border-border/60">
                <th className="text-left px-4 py-2 font-medium">Source</th>
                <th className="text-right px-4 py-2 font-medium">Leads</th>
                <th className="text-right px-4 py-2 font-medium">Conv. Rate</th>
              </tr>
            </thead>
            <tbody>
              {sourceStats.map(s => (
                <tr key={s.name} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-2.5 font-medium">{s.name}</td>
                  <td className="px-4 py-2.5 text-right num">{s.count}</td>
                  <td className="px-4 py-2.5 text-right num font-semibold text-success">{s.rate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Objection Frequency */}
        <div className="card-surface">
          <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
            <div className="text-[13px] font-semibold">Objection Frequency Report</div>
          </div>
          <div className="p-4 space-y-4">
            {objectionStats.map(o => {
              const max = Math.max(...objectionStats.map(x => x.count)) || 1;
              const pct = (o.count / max) * 100;
              return (
                <div key={o.name}>
                  <div className="flex justify-between text-[12px] mb-1">
                    <span>{o.name}</span>
                    <span className="font-semibold">{o.count} cases</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-accent transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lead Aging & Risk Report */}
        <div className="card-surface lg:col-span-2">
          <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <div className="text-[13px] font-semibold">Lead Aging & Overdue Analysis</div>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-3 rounded-md bg-destructive/5 border border-destructive/20 text-center">
                <div className="text-[20px] font-bold text-destructive num">{stats.overdue}</div>
                <div className="text-[11px] uppercase text-muted-foreground">Currently Overdue</div>
              </div>
              <div className="p-3 rounded-md bg-warning/5 border border-warning/20 text-center">
                <div className="text-[20px] font-bold text-warning num">
                  {leads.filter(l => l.status === "NEW" && l.slaMinutesLeft < 0).length}
                </div>
                <div className="text-[11px] uppercase text-muted-foreground">Untouched Escalations</div>
              </div>
              <div className="p-3 rounded-md bg-info/5 border border-info/20 text-center">
                <div className="text-[20px] font-bold text-info num">
                  {leads.filter(l => l.status === "ATTEMPTED").length}
                </div>
                <div className="text-[11px] uppercase text-muted-foreground">Retry Pending</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default Reports;
