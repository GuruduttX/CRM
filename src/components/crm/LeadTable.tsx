import { Lead, leads } from "@/lib/crm-data";
import { StatusPill } from "./StatusPill";
import { SlaTimer } from "./SlaTimer";
import { Avatar } from "./Avatar";
import { Phone, MessageSquare, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

interface Props {
  rows?: Lead[];
  compact?: boolean;
  hideHeader?: boolean;
}

export function LeadTable({ rows = leads, compact, hideHeader }: Props) {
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
                <th className="text-left font-medium px-3 py-2.5">Attempts</th>
                {!compact && <th className="text-left font-medium px-3 py-2.5">Created</th>}
                <th className="px-3 py-2.5"></th>
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((l) => {
              const emp = l.assignee.split(" ").map((s) => s[0]).slice(0, 2).join("");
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
                      <Avatar initials={emp} />
                      <span className="text-foreground">{l.assignee}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3"><StatusPill status={l.status} /></td>
                  <td className="px-3 py-3"><SlaTimer minutesLeft={l.slaMinutesLeft} /></td>
                  <td className="px-3 py-3 num">{l.attempts}</td>
                  {!compact && <td className="px-3 py-3 text-muted-foreground num">{l.createdAt}</td>}
                  <td className="px-3 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-border/80 hover:bg-secondary" title="Call">
                        <Phone className="h-3.5 w-3.5" />
                      </button>
                      <button className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-border/80 hover:bg-secondary" title="WhatsApp">
                        <MessageSquare className="h-3.5 w-3.5" />
                      </button>
                      <Link to={`/leads/${l.id}`} className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-border/80 hover:bg-secondary" title="Open">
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
    </div>
  );
}
