import { AppShell } from "@/components/crm/AppShell";
import { StatCard } from "@/components/crm/StatCard";
import { LeadTable } from "@/components/crm/LeadTable";
import { SlaTimer } from "@/components/crm/SlaTimer";
import { StatusPill } from "@/components/crm/StatusPill";
import { Avatar } from "@/components/crm/Avatar";
import { useRole } from "@/lib/role-context";
import { employees, leads, followUpRules } from "@/lib/crm-data";
import { Phone, Send, Clock, AlertTriangle, CheckCircle2, Bell, MessageSquare } from "lucide-react";

const EmployeeDashboard = () => {
  const { meId } = useRole();
  const me = employees.find((e) => e.id === meId) ?? employees[0];

  // "My Leads" — leads assigned to this employee
  const myLeads = leads.filter((l) => l.assignee === me.name);
  const myNew = myLeads.filter((l) => l.status === "NEW");
  const myFollowups = myLeads.filter((l) => l.status === "FOLLOW UP" || l.status === "DETAILS SENT");
  const myOverdue = myLeads.filter((l) => l.slaMinutesLeft < 0);

  // Reminders specific to me
  const reminders = [
    { time: "now", text: "Follow-up due — EMI-10416 (Negotiating, +24h)" },
    { time: "5 min ago", text: "Retry call — EMI-10420 (+2h)" },
    { time: "12 min ago", text: "Send details — EMI-10419 (CONNECTED → 30 min timer)" },
  ];

  return (
    <AppShell
      title={`Welcome, ${me.name.split(" ")[0]}`}
      subtitle="My Leads · Follow-ups · Reminders — every action you take is timestamped."
    >
      {/* Status bar */}
      <div className="card-surface p-4 mb-5 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <Avatar initials={me.initials} tone="accent" className="h-10 w-10 text-[13px]" />
          <div>
            <div className="font-semibold">{me.name}</div>
            <div className="text-[11.5px] text-muted-foreground">{me.role} · ID {me.id}</div>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <div className="text-[11.5px] text-muted-foreground">My Status</div>
          <div className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-card p-0.5">
            {(["Available", "Busy", "On Call", "Break"] as const).map((s) => (
              <button
                key={s}
                className={`px-2.5 py-1 rounded text-[11.5px] transition ${
                  me.status === s ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="hidden md:flex items-center gap-2 pl-3 border-l border-border/70 text-[11.5px]">
            <span className="text-muted-foreground">Workload</span>
            <span className="num font-semibold">{me.activeLeads} / 5</span>
            <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full"
                style={{
                  width: `${(me.activeLeads / 5) * 100}%`,
                  backgroundColor: me.activeLeads >= 5 ? "hsl(var(--destructive))" : "hsl(var(--accent))",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* My KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <StatCard label="My Active Leads" value={me.activeLeads} hint="max 5" tone="info" icon={<Phone className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Calls Done" value={me.callsDone} delta="today" tone="default" />
        <StatCard label="Details Sent" value={me.detailsSent} icon={<Send className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Converted" value={me.converted} tone="success" icon={<CheckCircle2 className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Overdue" value={me.overdue} tone="warning" icon={<Clock className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Conv. Rate" value={`${me.conversionRate.toFixed(1)}%`} tone="success" />
      </section>

      <section className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* My Reminders */}
        <div className="card-surface">
          <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2">
            <Bell className="h-4 w-4 text-accent" />
            <div className="text-[13px] font-semibold">My Reminders</div>
          </div>
          <ul className="divide-y divide-border/60">
            {reminders.map((r, i) => (
              <li key={i} className="px-4 py-3 flex items-start gap-3 hover:bg-muted/30">
                <MessageSquare className="h-3.5 w-3.5 text-muted-foreground mt-1" />
                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px]">{r.text}</div>
                  <div className="text-[11px] text-muted-foreground num">{r.time}</div>
                </div>
                <button className="text-[11.5px] text-accent font-medium hover:underline">Open</button>
              </li>
            ))}
          </ul>
        </div>

        {/* My Overdue / At-risk on my plate */}
        <div className="lg:col-span-2 card-surface">
          <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2 bg-destructive/5">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <div className="text-[13px] font-semibold">Action Required</div>
            <span className="ml-auto text-[11.5px] num text-destructive">{myOverdue.length} overdue</span>
          </div>
          {myOverdue.length === 0 ? (
            <div className="p-6 text-center text-[12.5px] text-muted-foreground">No overdue leads. Keep going.</div>
          ) : (
            <table className="w-full text-[13px]">
              <tbody>
                {myOverdue.map((l) => (
                  <tr key={l.id} className="border-b border-border/60 last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-2.5 num text-muted-foreground w-[110px]">{l.id}</td>
                    <td className="px-3 py-2.5 font-medium">{l.name}</td>
                    <td className="px-3 py-2.5"><StatusPill status={l.status} /></td>
                    <td className="px-3 py-2.5"><SlaTimer minutesLeft={l.slaMinutesLeft} /></td>
                    <td className="px-3 py-2.5 text-destructive text-[12px]">{l.atRisk ?? "Overdue"}</td>
                    <td className="px-3 py-2.5 text-right">
                      <button className="text-[12px] font-medium text-accent hover:underline">Act now</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[13px] font-semibold">My Leads</h2>
            <span className="text-[11.5px] text-muted-foreground">{myLeads.length} assigned</span>
          </div>
          <LeadTable rows={myLeads} compact />
        </div>

        <div className="card-surface">
          <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <div className="text-[13px] font-semibold">Follow-Up Schedule</div>
          </div>
          <table className="w-full text-[13px]">
            <tbody>
              {followUpRules.map((r) => (
                <tr key={r.situation} className="border-t border-border/60 first:border-0">
                  <td className="px-4 py-2.5">{r.situation}</td>
                  <td className="px-4 py-2.5 text-right num text-accent font-medium">{r.next}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-3 text-[11.5px] text-muted-foreground border-t border-border/60">
            Schedules are calculated automatically — you never compute timings manually.
          </div>
        </div>
      </section>
    </AppShell>
  );
};

export default EmployeeDashboard;
