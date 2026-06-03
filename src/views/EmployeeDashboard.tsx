"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/crm/AppShell";
import { SlaTimer } from "@/components/crm/SlaTimer";
import { StatusPill } from "@/components/crm/StatusPill";
import { Avatar } from "@/components/crm/Avatar";
import { useRole } from "@/lib/role-context";
import { useLeads } from "@/lib/lead-context";
import { followUpRules } from "@/lib/crm-data";
import { cn } from "@/lib/utils";
import { 
  Phone, Send, Clock, AlertTriangle, CheckCircle2, 
  Bell, MessageSquare, ArrowRight, Activity 
} from "lucide-react";

const EmployeeDashboard = () => {
  const { role, user } = useRole();
  const [currentPage, setCurrentPage] = useState(1);
  const { leads, notifications, empStatuses, updateEmployeeStatus } = useLeads();

  // "My Leads" — leads assigned to this employee
  const myLeads = leads.filter((l) => l.assignee === user?.name);
  const activeLeads = myLeads.filter(l => !["CONFIRMED", "LOST"].includes(l.status));
  const workload = activeLeads.length;

  // Global Status from Context
  const currentStatus = (user && empStatuses[user.name]) || "Available";
  
  // Dynamic stats
  const stats = useMemo(() => {
    const calls = myLeads.reduce((acc, l) => acc + l.attempts, 0);
    const sent = myLeads.filter(l => l.status === "DETAILS SENT").length;
    const converted = myLeads.filter(l => l.status === "CONFIRMED").length;
    const lost = myLeads.filter(l => l.status === "LOST").length;
    const overdue = activeLeads.filter(l => l.slaMinutesLeft < 0).length;
    const totalFinished = converted + lost;
    const rate = totalFinished > 0 ? (converted / totalFinished) * 100 : 0;
    
    return { calls, sent, converted, lost, overdue, rate };
  }, [myLeads, activeLeads]);

  const reminders = notifications.filter(n => n.type === 'emp' && n.targetUser === user?.name).slice(0, 5);

  const formatTime = (mins: number) => {
    const absMins = Math.abs(mins);
    if (absMins < 60) return `${absMins}m`;
    const h = Math.floor(absMins / 60);
    const m = absMins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  return (
    <AppShell
      title={`Welcome, ${user?.name.split(" ")[0] || "User"}`}
      subtitle="My Leads · Follow-ups · Reminders — every action you take is timestamped."
    >
      {/* Status bar */}
      <div className="card-surface p-4 mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar initials={user?.name.split(" ").map(s => s[0]).join("") || "U"} tone="accent" className="h-10 w-10 text-[13px]" />
          <div>
            <div className="font-semibold">{user?.name}</div>
            <div className="text-[11.5px] text-muted-foreground">Sales Executive · ID E{user?.id.slice(-2)}</div>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="text-[11.5px] text-muted-foreground">My Status</div>
            <div className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-slate-50 p-0.5">
              {(["Available", "Busy", "Break"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => user && updateEmployeeStatus(user.name, s)}
                  className={cn(
                    "px-4 py-1.5 rounded text-[11.5px] font-bold uppercase transition-all",
                    currentStatus === s ? "bg-slate-900 text-white shadow-md scale-[1.02]" : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/50"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 pl-3 border-l border-border/70 text-[11.5px]">
            <span className="text-muted-foreground">Workload</span>
            <span className="num font-bold text-[13px]">{workload} / 5</span>
            <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className={cn("h-full transition-all duration-500", workload >= 5 ? "bg-danger" : "bg-accent")}
                style={{ width: `${(workload / 5) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* My KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-6">
        <StatCard label="Active Leads" value={workload} hint="max 5" tone="info" icon={<Phone className="h-4 w-4" />} />
        <StatCard label="Calls Done" value={stats.calls} tone="default" icon={<Activity className="h-4 w-4" />} />
        <StatCard label="Details Sent" value={stats.sent} icon={<Send className="h-4 w-4" />} />
        <StatCard label="Converted" value={stats.converted} tone="success" icon={<CheckCircle2 className="h-4 w-4" />} />
        <StatCard label="Overdue" value={stats.overdue} tone={stats.overdue > 0 ? "danger" : "warning"} icon={<Clock className="h-4 w-4" />} />
        <StatCard label="Conv. Rate" value={`${stats.rate.toFixed(1)}%`} tone="success" icon={<Activity className="h-4 w-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        {/* My Reminders */}
        <div className="card-surface flex flex-col h-[350px]">
          <div className="px-4 py-3 border-b border-border/70 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[13px] font-bold">
              <Bell className="h-4 w-4 text-accent" /> My Reminders
            </div>
            <Link href="/notifications" className="text-[11px] text-accent hover:underline font-bold uppercase">See all</Link>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {reminders.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-30 italic text-[12px]">No reminders</div>
            ) : (
              reminders.map((r, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                  <MessageSquare className="h-3.5 w-3.5 text-muted-foreground mt-1" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[12.5px] leading-snug text-slate-800 line-clamp-2">{r.text}</div>
                    <div className="text-[10px] text-muted-foreground mt-1 uppercase font-bold tracking-wider">{r.time}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Action Required */}
        <div className="lg:col-span-2 card-surface flex flex-col h-[350px]">
          <div className="px-4 py-3 border-b border-border/70 flex items-center justify-between bg-danger/5">
            <div className="flex items-center gap-2 text-[13px] font-bold text-danger">
              <AlertTriangle className="h-4 w-4" /> My Daily To-Do
            </div>
            <Link href="/leads?status=NEW" className="text-[11px] text-danger hover:underline font-bold uppercase tracking-widest">Act now</Link>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div className="p-4 space-y-4">
              <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest border-b border-slate-100 pb-2">Pending Actions</div>
              {activeLeads.length === 0 && (
                <div className="py-10 text-center text-muted-foreground italic text-[12px]">All caught up! No pending actions.</div>
              )}
              {activeLeads.sort((a, b) => a.slaMinutesLeft - b.slaMinutesLeft).slice(0, 3).map(l => (
                <div key={l.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-accent/30 transition-all bg-slate-50/30">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "h-10 w-10 rounded-full flex items-center justify-center font-bold text-[13px]",
                      l.slaMinutesLeft < 0 ? "bg-danger/10 text-danger" : "bg-accent/10 text-accent"
                    )}>
                      {l.slaMinutesLeft < 0 ? "!" : "→"}
                    </div>
                    <div>
                      <div className="text-[13.5px] font-bold text-slate-900">{l.status === 'NEW' ? 'Immediate Call Required' : `Follow-up: ${l.name}`}</div>
                      <div className="text-[11px] text-muted-foreground">{l.id} · {l.status === 'NEW' ? 'NEW LEAD' : l.status}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={cn("text-[12px] font-bold num", l.slaMinutesLeft < 0 ? "text-danger" : "text-slate-600")}>
                      {l.slaMinutesLeft < 0 ? `Overdue ${formatTime(l.slaMinutesLeft)}` : `Due in ${l.slaMinutesLeft}m`}
                    </div>
                    <Link href={`/leads/${l.id}`} className="text-[11px] font-bold text-accent hover:underline uppercase tracking-tighter">Handle Task</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 card-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="text-[14px] font-bold">My Active Portfolio</h2>
            <Link href="/leads" className="text-[12px] text-accent font-bold hover:underline flex items-center gap-1">
              See all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-muted-foreground bg-slate-50/50">
                  <th className="px-5 py-4 font-bold border-b border-border">Lead ID</th>
                  <th className="px-5 py-4 font-bold border-b border-border">Name</th>
                  <th className="px-5 py-4 font-bold border-b border-border">Status</th>
                  <th className="px-5 py-4 font-bold border-b border-border">SLA</th>
                  <th className="px-5 py-4 text-right border-b border-border">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {activeLeads.map(l => (
                  <tr key={l.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-5 py-4 text-[13px] font-medium num">{l.id}</td>
                    <td className="px-5 py-4 font-bold text-[13px] text-slate-900">{l.name}</td>
                    <td className="px-5 py-4"><StatusPill status={l.status} /></td>
                    <td className="px-5 py-4">
                      <div className={cn("text-[13px] font-bold num", l.slaMinutesLeft < 0 ? "text-danger" : "text-slate-900")}>
                        {l.slaMinutesLeft > 0 ? `${l.slaMinutesLeft}m` : (l.slaMinutesLeft === 0 ? "Due" : `-${formatTime(l.slaMinutesLeft)}`)}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link href={`/leads/${l.id}`} className="text-[12px] font-bold text-accent hover:underline">Manage</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-surface h-fit">
          <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <div className="text-[13px] font-semibold">Follow-Up Schedule</div>
          </div>
          <table className="w-full text-[12px]">
            <tbody>
              {followUpRules.map((r) => (
                <tr key={r.situation} className="border-t border-border/60 first:border-0">
                  <td className="px-4 py-2.5 text-muted-foreground">{r.situation}</td>
                  <td className="px-4 py-2.5 text-right num text-accent font-bold">{r.next}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-3 text-[11px] text-muted-foreground border-t border-border/60 leading-relaxed italic">
            Schedules are calculated automatically based on your actions.
          </div>
        </div>
      </div>
    </AppShell>
  );
};

const StatCard = ({ label, value, icon, tone, hint }: any) => (
  <div className="card-surface p-4">
    <div className="flex items-center justify-between text-muted-foreground mb-2">
      <div className="text-[10px] uppercase tracking-widest font-bold">{label}</div>
      {icon}
    </div>
    <div className={cn("text-2xl font-bold num", tone === 'danger' && "text-danger")}>
      {value}
      {hint && <span className="text-[10px] text-muted-foreground font-medium ml-1.5 opacity-50 lowercase">{hint}</span>}
    </div>
  </div>
);

export default EmployeeDashboard;
