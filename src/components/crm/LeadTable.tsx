import { Lead } from "@/lib/crm-data";
import { StatusPill } from "./StatusPill";
import { SlaTimer } from "./SlaTimer";
import { Avatar } from "./Avatar";
import { Phone, MessageSquare, ChevronRight } from "lucide-react";
import { useRole } from "@/lib/role-context";
import Link from "next/link";
import { useState } from "react";
import { QuickResponseModal } from "./QuickResponseModal";
import { useLeads } from "@/lib/lead-context";
import { toast } from "sonner";

interface Props {
  rows?: Lead[];
  compact?: boolean;
  hideHeader?: boolean;
}

export function LeadTable({ rows = [], compact, hideHeader }: Props) {
  const { updateLeadInfo, updateEmployeeStatus } = useLeads();
  const { role, user } = useRole();
  const isExecutive = role === "Sales Executive";
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const handleCall = (l: Lead) => {
    if (user?.name) {
      updateEmployeeStatus(user.name, "Busy");
    }
    updateLeadInfo(l.id, {
      timeline: [...l.timeline, { 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
        label: "Outgoing Call Initiated", 
        by: user?.name || "Employee"
      }]
    }, user?.name || "Employee");
    window.open(`tel:${l.phone.replace(/\s/g, '')}`, "_self");
    toast.info(`Calling ${l.name}... (Status set to Busy)`);
  };

  return (
    <div className="card-surface overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          {!hideHeader && (
            <thead>
              <tr className="border-b border-border/70 bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left font-medium px-4 py-2.5">Lead ID</th>
                <th className="text-left font-medium px-3 py-2.5">Name</th>
                <th className="text-left font-medium px-3 py-2.5">Source</th>
                <th className="text-left font-medium px-3 py-2.5">Assigned</th>
                <th className="text-left font-medium px-3 py-2.5">Status</th>
                <th className="text-left font-medium px-3 py-2.5">SLA</th>
                {!isExecutive && <th className="text-left font-medium px-3 py-2.5">Assigner</th>}
                <th className="text-left font-medium px-3 py-2.5">Attempts</th>
                {!compact && <th className="text-left font-medium px-3 py-2.5">Created</th>}
                <th className="px-3 py-2.5"></th>
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((l) => {
              const initials = l.assignee !== "Unassigned" 
                ? l.assignee.split(" ").map((s) => s[0]).slice(0, 2).join("") 
                : "??";
              
              return (
                <tr key={l.id} className="border-b border-border/60 last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 num text-muted-foreground">{l.id}</td>
                  <td className="px-3 py-3">
                    <div className="font-medium text-foreground">{l.name}</div>
                    <div className="text-[11.5px] text-muted-foreground num">{l.phone}</div>
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">{l.source}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <Avatar initials={initials} tone={l.assignee === "Unassigned" ? "default" : "accent"} />
                      <span className={l.assignee === "Unassigned" ? "text-muted-foreground italic" : "text-foreground"}>
                        {l.assignee}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3"><StatusPill status={l.status} /></td>
                  <td className="px-3 py-3">
                    {l.slaMinutesLeft > 0 ? <SlaTimer minutesLeft={l.slaMinutesLeft} /> : <span className="text-muted-foreground">—</span>}
                  </td>
                  {!isExecutive && (
                    <td className="px-3 py-3 text-muted-foreground font-medium">
                      {l.assignedBy || "—"}
                    </td>
                  )}
                  <td className="px-3 py-3 num">{l.attempts}</td>
                  {!compact && <td className="px-3 py-3 text-muted-foreground num">{l.createdAt}</td>}
                  <td className="px-3 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      {isExecutive && (
                        <>
                          <button 
                            onClick={() => handleCall(l)}
                            className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-border/80 hover:bg-secondary" title="Call"
                          >
                            <Phone className="h-3.5 w-3.5" />
                          </button>
                          <button 
                            onClick={() => setSelectedLead(l)}
                            className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-border/80 hover:bg-secondary" title="WhatsApp"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                      <Link href={`/leads/${l.id}`} className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-border/80 hover:bg-secondary" title="Open">
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {selectedLead && (
        <QuickResponseModal 
          open={!!selectedLead} 
          onOpenChange={(open) => !open && setSelectedLead(null)} 
          lead={selectedLead} 
        />
      )}
    </div>
  );
}
