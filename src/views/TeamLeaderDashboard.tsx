import { AppShell } from "@/components/crm/AppShell";
import { StatCard } from "@/components/crm/StatCard";
import { LeadTable } from "@/components/crm/LeadTable";
import { Avatar } from "@/components/crm/Avatar";
import { useRole } from "@/lib/role-context";
import { useLeads } from "@/lib/lead-context";
import { Users, AlertTriangle, TrendingUp, Inbox, CheckCircle2, Activity, Clock, ChevronRight } from "lucide-react";
import Link from "next/link";

const TeamLeaderDashboard = () => {
  const { leads, empStatuses } = useLeads();
  const { users } = useRole();
  
  // Team Leader sees their team — real accounts only
  const team = users.filter((u) => u.role === "Sales Executive").map(u => ({
    ...u,
    initials: u.name.split(" ").map(n => n[0]).join("").toUpperCase(),
    status: empStatuses[u.name] || "Available"
  }));
  const teamNames = team.map((e) => e.name);
  const teamLeads = leads.filter((l) => teamNames.includes(l.assignee));
  const overdue = teamLeads.filter((l) => l.slaMinutesLeft < 0);
  const confirmed = teamLeads.filter((l) => l.status === "CONFIRMED").length;
  const lost = teamLeads.filter((l) => l.status === "LOST").length;
  const sent = teamLeads.filter((l) => ["DETAILS SENT", "FOLLOW UP", "NEGOTIATING"].includes(l.status)).length;

  // Limits for dashboard display
  const displayTeam = team.slice(0, 6);
  const displayOverdue = overdue.slice(0, 8);
  const displayAllLeads = teamLeads.slice(0, 8);

  return (
    <AppShell
      title="Team Leader Dashboard"
      subtitle="Manage your team · Assign / reassign leads · Monitor follow-ups"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[14px] font-bold uppercase tracking-widest text-slate-500">Live Overview</h2>
        <Link 
          href="/employees" 
          className="inline-flex items-center gap-2 rounded-md bg-white border border-border px-4 py-2 text-[12px] font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
        >
          <Users className="h-4 w-4 text-accent" />
          Manage Entire Team
        </Link>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard label="Team Size" value={team.length} icon={<Users className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Team Leads" value={teamLeads.length} tone="info" icon={<Inbox className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Pipeline" value={sent} tone="default" icon={<Activity className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Confirmed" value={confirmed} tone="success" icon={<CheckCircle2 className="h-4 w-4 text-muted-foreground" />} />
        <StatCard label="Overdue" value={overdue.length} tone="warning" icon={<Clock className="h-4 w-4 text-muted-foreground" />} />
      </section>

      {/* Team workload */}
      <section className="mt-5 card-surface">
        <div className="px-4 py-3 border-b border-border/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <div className="text-[13px] font-semibold">Team Workload & Performance</div>
          </div>
          {team.length > 6 && (
            <Link href="/employees" className="text-[11px] font-bold text-accent hover:underline flex items-center gap-1 uppercase tracking-wider">
              View All Team <ChevronRight className="h-3 w-3" />
            </Link>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-px bg-border/60">
          {displayTeam.map((e) => {
            const empLeads = leads.filter(l => l.assignee === e.name);
            const activeLeads = empLeads.filter(l => !["CONFIRMED", "LOST"].includes(l.status)).length;
            const empCalls = empLeads.reduce((acc, l) => acc + l.attempts, 0);
            const empSent = empLeads.filter(l => l.timeline.some(t => t.label.includes("Details Sent"))).length;
            const empConv = empLeads.filter(l => l.status === "CONFIRMED").length;
            const empLost = empLeads.filter(l => l.status === "LOST").length;

            const initials = e.name.split(" ").map(s => s[0]).join("").toUpperCase();
            
            return (
              <div key={e.id} className="bg-card p-4">
                <div className="flex items-center gap-3">
                  <Avatar initials={initials} tone="accent" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-[13px]">{e.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          e.status === "Available" ? "bg-success" :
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
                    <span className="num">{activeLeads} / 5</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: `${(activeLeads / 5) * 100}%`,
                        backgroundColor: activeLeads >= 5 ? "hsl(var(--destructive))" : "hsl(var(--accent))",
                      }}
                    />
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-1.5 text-center">
                  <Mini label="Calls" value={empCalls} />
                  <Mini label="Sent" value={empSent} />
                  <Mini label="Conv." value={empConv} tone="success" />
                  <Mini label="Lost" value={empLost} tone="danger" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-5 card-surface">
        <div className="px-4 py-3 border-b border-border/70 flex items-center justify-between bg-destructive/5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <div className="text-[13px] font-semibold">Team — Overdue / At Risk</div>
            <span className="text-[11.5px] num text-destructive ml-2">({overdue.length} requires action)</span>
          </div>
          {overdue.length > 8 && (
            <Link href="/audit" className="text-[11px] font-bold text-destructive hover:underline flex items-center gap-1 uppercase tracking-wider">
              Audit & Tracking <ChevronRight className="h-3 w-3" />
            </Link>
          )}
        </div>
        <LeadTable rows={displayOverdue} hideHeader />
        {overdue.length > 8 && (
           <div className="px-4 py-3 bg-slate-50/50 text-center border-t border-border/50">
             <Link href="/audit" className="text-[12px] font-medium text-slate-500 hover:text-accent flex items-center justify-center gap-1">
               See all {overdue.length} overdue entries in Audit Logs <ChevronRight className="h-3.5 w-3.5" />
             </Link>
           </div>
        )}
      </section>

      <section className="mt-5">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <h2 className="text-[13px] font-semibold">All Team Leads</h2>
            <span className="text-[11.5px] text-muted-foreground">{teamLeads.length} total · {lost} lost</span>
          </div>
          {teamLeads.length > 8 && (
            <Link href="/leads" className="text-[11.5px] font-medium text-accent hover:underline flex items-center gap-1">
              View All <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
        <LeadTable rows={displayAllLeads} />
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
