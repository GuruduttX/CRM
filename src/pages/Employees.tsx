import { AppShell } from "@/components/crm/AppShell";
import { Avatar } from "@/components/crm/Avatar";
import { employees } from "@/lib/crm-data";

const Employees = () => {
  return (
    <AppShell title="Employees" subtitle="Workload balancing · max 5 active leads per employee · status & performance.">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {employees.map((e) => {
          const pct = (e.activeLeads / 5) * 100;
          return (
            <div key={e.id} className="card-surface p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar initials={e.initials} tone="accent" className="h-10 w-10 text-[13px]" />
                  <div>
                    <div className="font-semibold">{e.name}</div>
                    <div className="text-[11.5px] text-muted-foreground">{e.role}</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] rounded-full border border-border/80 px-2 py-0.5">
                  <span className={`h-1.5 w-1.5 rounded-full ${
                    e.status === "Available" ? "bg-success" :
                    e.status === "On Call" ? "bg-info" :
                    e.status === "Busy" ? "bg-warning" : "bg-muted-foreground"
                  }`} />
                  {e.status}
                </span>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-[11.5px] text-muted-foreground">
                  <span>Active leads (workload)</span>
                  <span className="num">{e.activeLeads} / 5</span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: e.activeLeads >= 5 ? "hsl(var(--destructive))" : "hsl(var(--accent))",
                    }}
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <Stat label="Calls" value={e.callsDone} />
                <Stat label="Sent" value={e.detailsSent} />
                <Stat label="Conv." value={e.converted} tone="success" />
                <Stat label="Lost" value={e.lost} tone="danger" />
                <Stat label="Overdue" value={e.overdue} tone="warning" />
                <Stat label="Conv. Rate" value={`${e.conversionRate.toFixed(1)}%`} tone="accent" />
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
};

const Stat = ({ label, value, tone }: { label: string; value: string | number; tone?: "danger" | "success" | "warning" | "accent" }) => (
  <div className="rounded-md bg-muted/50 py-2">
    <div className={`text-[14px] num font-semibold ${
      tone === "success" ? "text-success" :
      tone === "danger" ? "text-destructive" :
      tone === "warning" ? "text-warning" :
      tone === "accent" ? "text-accent" : ""
    }`}>{value}</div>
    <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{label}</div>
  </div>
);

export default Employees;
