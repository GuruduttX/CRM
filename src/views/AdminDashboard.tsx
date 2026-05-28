import { AppShell } from "@/components/crm/AppShell";
import { StatCard } from "@/components/crm/StatCard";
import { LeadTable } from "@/components/crm/LeadTable";
import { StatusPill } from "@/components/crm/StatusPill";
import { SlaTimer } from "@/components/crm/SlaTimer";
import { Avatar } from "@/components/crm/Avatar";
import { useRole } from "@/lib/role-context";
import { useLeads } from "@/lib/lead-context";
import { employees } from "@/lib/crm-data";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { 
  AlertTriangle, Activity, TrendingUp, Inbox, PhoneCall, 
  Send, CheckCircle2, XCircle, Clock, ArrowRight 
} from "lucide-react";

const AdminDashboard = () => {
  const { leads, empStatuses } = useLeads();
  const { users } = useRole();
  
  // 9.1 Summary Section Calculations
  const stats = {
    new: leads.filter(l => l.status === "NEW").length,
    contacted: leads.filter(l => ["ATTEMPTED", "CONNECTED", "DETAILS SENT", "FOLLOW UP", "NEGOTIATING"].includes(l.status)).length,
    sent: leads.filter(l => ["DETAILS SENT", "FOLLOW UP", "NEGOTIATING", "CONFIRMED"].includes(l.status)).length,
    confirmed: leads.filter(l => l.status === "CONFIRMED").length,
    lost: leads.filter(l => l.status === "LOST").length,
    overdue: leads.filter(l => l.slaMinutesLeft < 0).length,
  };

  // 9.2 At-Risk Leads Panel
  const atRisk = leads.filter((l) => !!l.atRisk);

  // 9.3 Employee Performance Calculation — Real Data Only
  const performance = users.filter(u => u.role === "Sales Executive").map(emp => {
    const empLeads = leads.filter(l => l.assignee === emp.name);
    const converted = empLeads.filter(l => l.status === "CONFIRMED").length;
    const lost = empLeads.filter(l => l.status === "LOST").length;
    const totalFinished = converted + lost;
    
    return {
      ...emp,
      initials: emp.name.split(" ").map(n => n[0]).join("").toUpperCase(),
      status: empStatuses[emp.name] || "Available",
      activeLeads: empLeads.filter(l => !["CONFIRMED", "LOST"].includes(l.status)).length,
      callsDone: empLeads.reduce((acc, l) => acc + l.attempts, 0),
      detailsSent: empLeads.filter(l => l.timeline.some(t => t.label.includes("Details Sent"))).length,
      converted,
      lost,
      overdue: empLeads.filter(l => l.slaMinutesLeft < 0).length,
      conversionRate: totalFinished > 0 ? (converted / totalFinished) * 100 : 0
    };
  });

  // 9.4 Live Activity Feed — Filter out closed leads
  const combinedActivity = leads
    .filter(l => l.status !== "CONFIRMED" && l.status !== "LOST")
    .flatMap(l => l.timeline.map(t => ({ ...t, leadId: l.id, leadName: l.name })))
    .sort((a, b) => b.time.localeCompare(a.time))
    .slice(0, 15);

  return (
    <AppShell
      title="Master Admin Dashboard"
      subtitle="Every lead must be tracked. Every lead must be assigned. Every lead must be followed up."
    >
      {/* 9.1 Summary Section */}
      <section className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <StatCard label="New Leads" value={stats.new} tone="info" icon={<Inbox className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Contacted" value={stats.contacted} tone="success" icon={<PhoneCall className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Details Sent" value={stats.sent} tone="default" icon={<Send className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Confirmed" value={stats.confirmed} tone="success" icon={<CheckCircle2 className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Lost" value={stats.lost} tone="danger" icon={<XCircle className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Overdue" value={stats.overdue} tone="warning" icon={<Clock className="h-4 w-4 text-muted-foreground" />} />
      </section>

      {/* 9.2 At-Risk Leads Panel */}
      <section className="mt-5 card-surface overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/70 bg-destructive/5">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-destructive/10 text-destructive">
              <AlertTriangle className="h-3.5 w-3.5" />
            </span>
            <div>
              <div className="text-[13px] font-semibold">At-Risk Leads (Top 6)</div>
              <div className="text-[11.5px] text-muted-foreground">Untouched · Overdue follow-ups · Escalated items</div>
            </div>
          </div>
          <Link href="/notifications" className="text-[11.5px] num text-destructive font-bold uppercase tracking-widest hover:underline flex items-center gap-1.5">
            {atRisk.length} Total Risk Leads <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <table className="w-full text-[13px]">
          <tbody>
            {atRisk.slice(0, 6).map((l) => (
              <tr key={l.id} className="border-b border-border/60 last:border-0 hover:bg-muted/30 group">
                <td className="px-4 py-2.5 num text-muted-foreground w-[110px]">{l.id}</td>
                <td className="px-3 py-2.5 font-bold text-slate-800">{l.name}</td>
                <td className="px-3 py-2.5"><StatusPill status={l.status} /></td>
                <td className="px-3 py-2.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-destructive">
                    <AlertTriangle className="h-2.5 w-2.5" /> {l.atRisk}
                  </div>
                </td>
                <td className="px-3 py-2.5"><SlaTimer minutesLeft={l.slaMinutesLeft} /></td>
                <td className="px-3 py-2.5 text-muted-foreground font-medium text-[12px]">{l.assignee}</td>
                <td className="px-3 py-2.5 text-right">
                  <Link href={`/leads/${l.id}`} className="text-accent font-bold text-[11px] hover:underline uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">
                    Manage Lead
                  </Link>
                </td>
              </tr>
            ))}
            {atRisk.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground italic">No leads currently at risk.</td></tr>
            )}
          </tbody>
        </table>
      </section>

      <section className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 9.3 Employee Performance Panel */}
        <div className="lg:col-span-2 card-surface flex flex-col min-h-[460px]">
          <Link href="/employees" className="flex items-center justify-between px-4 py-3 border-b border-border/70 hover:bg-slate-50 transition-colors group">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <div className="text-[13px] font-bold">Employee Performance</div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-accent transition-colors" />
          </Link>
          <div className="overflow-auto flex-1">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border/60 bg-slate-50/50">
                  <th className="text-left font-bold px-4 py-3">Employee</th>
                  <th className="text-right font-bold px-3 py-3">Active</th>
                  <th className="text-right font-bold px-3 py-3">Calls</th>
                  <th className="text-right font-bold px-3 py-3">Sent</th>
                  <th className="text-right font-bold px-3 py-3">Conv.</th>
                  <th className="text-right font-bold px-3 py-3">Lost</th>
                  <th className="text-right font-bold px-3 py-3">Overdue</th>
                  <th className="text-right font-bold px-4 py-3">Rate</th>
                </tr>
              </thead>
              <tbody>
                {performance.slice(0, 6).map((e) => (
                  <tr key={e.id} className="border-b border-border/60 hover:bg-muted/30 last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="relative">
                          <Avatar initials={e.initials} />
                          <span className={cn(
                            "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white",
                            e.status === "Available" ? "bg-success" :
                            e.status === "Busy" ? "bg-warning" : "bg-slate-400"
                          )} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 leading-tight truncate">{e.name}</div>
                          <div className="text-[10px] text-muted-foreground font-medium uppercase">{e.status}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right num">
                      <span className={cn("font-bold", e.activeLeads >= 5 ? "text-danger" : "text-slate-700")}>{e.activeLeads}/5</span>
                    </td>
                    <td className="px-3 py-3 text-right num font-medium">{e.callsDone}</td>
                    <td className="px-3 py-3 text-right num font-medium">{e.detailsSent}</td>
                    <td className="px-3 py-3 text-right num text-success font-bold">{e.converted}</td>
                    <td className="px-3 py-3 text-right num text-danger font-medium">{e.lost}</td>
                    <td className="px-3 py-3 text-right num text-danger font-bold">{e.overdue}</td>
                    <td className="px-4 py-3 text-right num font-bold text-slate-900">{e.conversionRate.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 9.4 Live Activity Feed */}
        <div className="card-surface">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border/70">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-muted-foreground" />
              <div className="text-[13px] font-semibold">Live Activity Feed</div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse-dot" /> Live
            </span>
          </div>
          <ul className="px-2 py-2 max-h-[420px] overflow-auto">
            {combinedActivity.map((a, i) => (
              <li key={i} className="flex gap-3 px-2 py-2 rounded-md hover:bg-muted/40 transition-colors">
                <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                <div className="min-w-0">
                  <div className="text-[12.5px] leading-snug"><b>{a.leadId}:</b> {a.label}</div>
                  <div className="text-[11px] text-muted-foreground num">{a.time} {a.by && `by ${a.by}`}</div>
                </div>
              </li>
            ))}
            {combinedActivity.length === 0 && (
              <li className="px-4 py-12 text-center text-muted-foreground text-[12px] italic">No activity recorded yet.</li>
            )}
          </ul>
        </div>
      </section>

      <section className="mt-5">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-[13px] font-semibold">Recent Leads</h2>
          <a href="/leads" className="text-[12px] text-muted-foreground hover:text-foreground">All leads →</a>
        </div>
        <LeadTable rows={leads.slice(0, 6)} />
      </section>
    </AppShell>
  );
};

export default AdminDashboard;
