import { AppShell } from "@/components/crm/AppShell";
import { StatCard } from "@/components/crm/StatCard";
import { LeadTable } from "@/components/crm/LeadTable";
import { Avatar } from "@/components/crm/Avatar";
import { employees, leads } from "@/lib/crm-data";
import { Users, AlertTriangle, TrendingUp, Inbox, CheckCircle2, XCircle, Clock } from "lucide-react";

const TeamLeaderDashboard = () => {
  // Team Leader sees their team — for the demo, all Sales Executives
  const team = employees.filter((e) => e.role === "Sales Executive");
  const teamNames = team.map((e) => e.name);
  const teamLeads = leads.filter((l) => teamNames.includes(l.assignee));
  const overdue = teamLeads.filter((l) => l.slaMinutesLeft < 0);
  const confirmed = teamLeads.filter((l) => l.status === "CONFIRMED").length;
  const lost = teamLeads.filter((l) => l.status === "LOST").length;
  const sent = teamLeads.filter((l) => l.status === "DETAILS SENT" || l.status === "FOLLOW UP" || l.status === "NEGOTIATING").length;

  return (
    <AppShell
      title="Team Leader Dashboard"
      subtitle="Manage your team · Assign / reassign leads · Monitor follow-ups"
    >
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard label="Team Size" value={team.length} icon={<Users className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Team Leads" value={teamLeads.length} tone="info" icon={<Inbox className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Details Sent / Pipeline" value={sent} tone="default" />
        <StatCard label="Confirmed" value={confirmed} tone="success" icon={<CheckCircle2 className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Overdue" value={overdue.length} tone="warning" icon={<Clock className="h-4 w-4 text-muted-foreground" />} />
      </section>

      {/* Team workload */}
      <section className="mt-5 card-surface">
        <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
          <div className="text-[13px] font-semibold">Team Workload & Performance</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-px bg-border/60">
          {team.map((e) => {
            const pct = (e.activeLeads / 5) * 100;
            return (
              <div key={e.id} className="bg-card p-4">
                <div className="flex items-center gap-3">
                  <Avatar initials={e.initials} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-[13px]">{e.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          e.status === "Available" ? "bg-success" :
                          e.status === "On Call" ? "bg-info" :
                          e.status === "Busy" ? "bg-warning" : "bg-muted-foreground"
                        }`} />
                        {e.status}
                      </span>
                    </div>
                  </div>
                  <button className="text-[11.5px] text-accent font-medium hover:underline">Reassign</button>
                </div>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Active leads</span>
                    <span className="num">{e.activeLeads} / 5</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: e.activeLeads >= 5 ? "hsl(var(--destructive))" : "hsl(var(--accent))",
                      }}
                    />
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-1.5 text-center">
                  <Mini label="Calls" value={e.callsDone} />
                  <Mini label="Sent" value={e.detailsSent} />
                  <Mini label="Conv." value={e.converted} tone="success" />
                  <Mini label="Lost" value={e.lost} tone="danger" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-5 card-surface">
        <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2 bg-destructive/5">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <div className="text-[13px] font-semibold">Team — Overdue / At Risk</div>
          <span className="ml-auto text-[11.5px] num text-destructive">{overdue.length} requires action</span>
        </div>
        <LeadTable rows={overdue} hideHeader />
      </section>

      <section className="mt-5">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-[13px] font-semibold">All Team Leads</h2>
          <span className="text-[11.5px] text-muted-foreground">{teamLeads.length} total · {lost} lost</span>
        </div>
        <LeadTable rows={teamLeads} />
      </section>
    </AppShell>
  );
};

const Mini = ({ label, value, tone }: { label: string; value: number; tone?: "success" | "danger" }) => (
  <div className="rounded-md bg-muted/60 py-1.5">
    <div className={`text-[12.5px] num font-semibold ${
      tone === "success" ? "text-success" : tone === "danger" ? "text-destructive" : ""
    }`}>{value}</div>
    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
  </div>
);

export default TeamLeaderDashboard;
