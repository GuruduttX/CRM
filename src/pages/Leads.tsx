import { useMemo, useState } from "react";
import { AppShell } from "@/components/crm/AppShell";
import { LeadTable } from "@/components/crm/LeadTable";
import { leads, STATUS_ORDER, LeadStatus } from "@/lib/crm-data";
import { cn } from "@/lib/utils";
import { Filter, Download } from "lucide-react";

const Leads = () => {
  const [active, setActive] = useState<LeadStatus | "ALL">("ALL");

  const counts = useMemo(() => {
    const c: Record<string, number> = { ALL: leads.length };
    STATUS_ORDER.forEach((s) => (c[s] = leads.filter((l) => l.status === s).length));
    return c;
  }, []);

  const rows = active === "ALL" ? leads : leads.filter((l) => l.status === active);

  return (
    <AppShell title="Leads" subtitle="Lead lifecycle from NEW to CONFIRMED — every action is timestamped.">
      <div className="card-surface p-1.5 mb-4 flex items-center gap-1 overflow-x-auto">
        {(["ALL", ...STATUS_ORDER] as const).map((s) => (
          <button
            key={s}
            onClick={() => setActive(s)}
            className={cn(
              "shrink-0 inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition",
              active === s ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {s}
            <span className={cn("num text-[11px] rounded px-1.5 py-0.5",
              active === s ? "bg-primary-foreground/15" : "bg-muted")}>{counts[s] ?? 0}</span>
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2 pr-1">
          <button className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-card px-2.5 py-1.5 text-[12px] hover:bg-secondary">
            <Filter className="h-3.5 w-3.5" /> Filters
          </button>
          <button className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-card px-2.5 py-1.5 text-[12px] hover:bg-secondary">
            <Download className="h-3.5 w-3.5" /> Export
          </button>
        </div>
      </div>

      <LeadTable rows={rows} />
    </AppShell>
  );
};

export default Leads;
