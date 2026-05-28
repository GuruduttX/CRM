import { useMemo, useState } from "react";
import { AppShell } from "@/components/crm/AppShell";
import { LeadTable } from "@/components/crm/LeadTable";
import { useLeads } from "@/lib/lead-context";
import { useRole } from "@/lib/role-context";
import { STATUS_ORDER, LeadStatus } from "@/lib/crm-data";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, isSameDay } from "date-fns";
import { Filter, Download, Calendar as CalendarIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const Leads = () => {
  const { leads } = useLeads();
  const { user, role } = useRole();
  const [active, setActive] = useState<LeadStatus | "ALL">("ALL");

  const [date, setDate] = useState<Date | undefined>(undefined);

  const myLeads = useMemo(() => {
    let filtered = leads;
    if (role === "Sales Executive") {
      filtered = filtered.filter(l => l.assignee === user?.name);
    }
    
    if (date) {
      filtered = filtered.filter(l => {
        const leadDate = new Date(l.fullIsoDate);
        return isSameDay(leadDate, date);
      });
    }
    return filtered;
  }, [leads, role, user, date]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { ALL: myLeads.length };
    STATUS_ORDER.forEach((s) => (c[s] = myLeads.filter((l) => l.status === s).length));
    return c;
  }, [myLeads]);

  const rows = active === "ALL" ? myLeads : myLeads.filter((l) => l.status === active);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const totalPages = Math.ceil(rows.length / pageSize) || 1;
  const paginatedRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <AppShell title="Leads" subtitle="Lead lifecycle from NEW to CONFIRMED — every action is timestamped.">
      <div className="card-surface p-1.5 mb-4 flex items-center gap-1 overflow-x-auto">
        {(["ALL", ...STATUS_ORDER] as const).map((s) => (
          <button
            key={s}
            onClick={() => { setActive(s); setCurrentPage(1); }}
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
          <Popover>
            <PopoverTrigger asChild>
              <button className={cn(
                "inline-flex items-center gap-2 rounded-md border border-border/80 bg-card px-3 py-1.5 text-[12px] hover:bg-secondary transition-all min-w-[140px]",
                date && "border-primary/50 bg-primary/5 text-primary"
              )}>
                <CalendarIcon className="h-3.5 w-3.5" />
                {date ? format(date, "PPP") : "Pick a date"}
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {date && (
            <button 
              onClick={() => setDate(undefined)}
              className="h-8.5 w-8.5 inline-flex items-center justify-center rounded-md border border-border/80 bg-card hover:bg-secondary text-muted-foreground hover:text-danger transition-colors"
              title="Clear Filter"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <button className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-card px-2.5 py-1.5 text-[12px] hover:bg-secondary">
            <Filter className="h-3.5 w-3.5" /> Filters
          </button>
          <button className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-card px-2.5 py-1.5 text-[12px] hover:bg-secondary">
            <Download className="h-3.5 w-3.5" /> Export
          </button>
        </div>
      </div>

      <LeadTable rows={paginatedRows} />

      <div className="mt-4 flex items-center justify-between px-2">
        <div className="text-[13px] text-muted-foreground">
          Showing <span className="font-medium text-foreground">{(currentPage - 1) * pageSize + 1}</span> to <span className="font-medium text-foreground">{Math.min(currentPage * pageSize, rows.length)}</span> of <span className="font-medium text-foreground">{rows.length}</span> leads
        </div>
        <div className="flex items-center gap-4">
          <div className="text-[13px] font-medium">Page {currentPage} of {totalPages}</div>
          <div className="flex items-center gap-1">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
              className="h-8 px-3 rounded-md border border-border/80 bg-card text-[12.5px] font-medium disabled:opacity-50 hover:bg-secondary transition"
            >
              Previous
            </button>
            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => prev + 1)}
              className="h-8 px-3 rounded-md border border-border/80 bg-card text-[12.5px] font-medium disabled:opacity-50 hover:bg-secondary transition"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default Leads;
