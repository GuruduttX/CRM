import { AppShell } from "@/components/crm/AppShell";
import { StatCard } from "@/components/crm/StatCard";
import { LeadTable } from "@/components/crm/LeadTable";
import { StatusPill } from "@/components/crm/StatusPill";
import { SlaTimer } from "@/components/crm/SlaTimer";
import { Avatar } from "@/components/crm/Avatar";
import { employees, leads, liveActivity } from "@/lib/crm-data";
import { AlertTriangle, Activity, TrendingUp, Inbox, PhoneCall, Send, CheckCircle2, XCircle, Clock } from "lucide-react";

const AdminDashboard = () => {
  const atRisk = leads.filter((l) => l.atRisk);

  return (
    <AppShell
      title="Master Admin Dashboard"
      subtitle="Every lead must be tracked. Every lead must be assigned. Every lead must be followed up."
    >
      {/* 9.1 Summary Section */}
      <section className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <StatCard label="New Leads" value={42} delta="+12" tone="info" icon={<Inbox className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Contacted" value={128} delta="+18" tone="success" icon={<PhoneCall className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Details Sent" value={86} delta="+9" tone="default" icon={<Send className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Confirmed" value={24} delta="+4" tone="success" icon={<CheckCircle2 className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Lost" value={11} delta="+2" tone="danger" icon={<XCircle className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Overdue" value={7} delta="needs action" tone="warning" icon={<Clock className="h-4 w-4 text-muted-foreground" />} />
      </section>

      {/* 9.2 At-Risk Leads Panel — must always stay visible at top */}
      <section className="mt-5 card-surface overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/70 bg-destructive/5">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-destructive/10 text-destructive">
              <AlertTriangle className="h-3.5 w-3.5" />
            </span>
            <div>
              <div className="text-[13px] font-semibold">At-Risk Leads</div>
              <div className="text-[11.5px] text-muted-foreground">Untouched · Overdue follow-ups · 3 missed calls · Stale negotiation · Ignored reminders</div>
            </div>
          </div>
          <span className="text-[11.5px] num text-destructive font-medium">{atRisk.length} requires action</span>
        </div>
        <table className="w-full text-[13px]">
          <tbody>
            {atRisk.map((l) => (
              <tr key={l.id} className="border-b border-border/60 last:border-0 hover:bg-muted/30">
                <td className="px-4 py-2.5 num text-muted-foreground w-[110px]">{l.id}</td>
                <td className="px-3 py-2.5 font-medium">{l.name}</td>
                <td className="px-3 py-2.5"><StatusPill status={l.status} /></td>
                <td className="px-3 py-2.5 text-destructive text-[12px]">{l.atRisk}</td>
                <td className="px-3 py-2.5"><SlaTimer minutesLeft={l.slaMinutesLeft} /></td>
                <td className="px-3 py-2.5 text-muted-foreground">{l.assignee}</td>
                <td className="px-3 py-2.5 text-right">
                  <button className="text-[12px] font-medium text-accent hover:underline">Reassign / Escalate</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 9.3 Employee Performance Panel */}
        <div className="lg:col-span-2 card-surface">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border/70">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <div className="text-[13px] font-semibold">Employee Performance</div>
            </div>
            <button className="text-[12px] text-muted-foreground hover:text-foreground">View all →</button>
          </div>
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left font-medium px-4 py-2">Employee</th>
                <th className="text-left font-medium px-3 py-2">Status</th>
                <th className="text-right font-medium px-3 py-2">Active</th>
                <th className="text-right font-medium px-3 py-2">Calls</th>
                <th className="text-right font-medium px-3 py-2">Sent</th>
                <th className="text-right font-medium px-3 py-2">Conv.</th>
                <th className="text-right font-medium px-3 py-2">Lost</th>
                <th className="text-right font-medium px-3 py-2">Overdue</th>
                <th className="text-right font-medium px-4 py-2">Conv. Rate</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => (
                <tr key={e.id} className="border-t border-border/60 hover:bg-muted/30">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <Avatar initials={e.initials} />
                      <div className="leading-tight">
                        <div className="font-medium">{e.name}</div>
                        <div className="text-[11px] text-muted-foreground">{e.role}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="inline-flex items-center gap-1.5 text-[11.5px]">
                      <span className={`h-1.5 w-1.5 rounded-full ${
                        e.status === "Available" ? "bg-success" :
                        e.status === "On Call" ? "bg-info" :
                        e.status === "Busy" ? "bg-warning" : "bg-muted-foreground"
                      }`} />
                      {e.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right num">
                    <span className={e.activeLeads >= 5 ? "text-warning font-medium" : ""}>{e.activeLeads}/5</span>
                  </td>
                  <td className="px-3 py-2.5 text-right num">{e.callsDone}</td>
                  <td className="px-3 py-2.5 text-right num">{e.detailsSent}</td>
                  <td className="px-3 py-2.5 text-right num text-success">{e.converted}</td>
                  <td className="px-3 py-2.5 text-right num text-destructive">{e.lost}</td>
                  <td className="px-3 py-2.5 text-right num">{e.overdue}</td>
                  <td className="px-4 py-2.5 text-right num font-semibold">{e.conversionRate.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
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
            {liveActivity.map((a, i) => (
              <li key={i} className="flex gap-3 px-2 py-2 rounded-md hover:bg-muted/40">
                <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                <div className="min-w-0">
                  <div className="text-[12.5px] leading-snug">{a.text}</div>
                  <div className="text-[11px] text-muted-foreground num">{a.time}</div>
                </div>
              </li>
            ))}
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
