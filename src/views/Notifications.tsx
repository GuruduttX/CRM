"use client";

import { AppShell } from "@/components/crm/AppShell";
import { Bell, AlertTriangle, MessageSquare, Clock, CheckCircle2, Trash2, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useLeads } from "@/lib/lead-context";
import { useRole } from "@/lib/role-context";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { StatusPill } from "@/components/crm/StatusPill";
import { useState } from "react";

const ITEMS_PER_PAGE = 10;

const Notifications = () => {
  const { notifications, leads, clearAllNotifications, markNotificationAsRead } = useLeads();
  const { role, user } = useRole();
  const [currentPage, setCurrentPage] = useState(1);

  // Mark as read when viewing (optional - depends on if they want history or to clear it)
  // For now, let's keep them but allow individual removal
  
  const isAdmin = role === "Admin / Owner" || role === "Team Leader";
  const filtered = notifications.filter(n => {
    if (isAdmin) return n.type === 'admin';
    return n.type === 'emp' && n.targetUser === user?.name;
  });
  const atRiskLeads = leads.filter(l => !!l.atRisk);

  // Pagination for history
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;
  const paginatedNotifications = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <AppShell 
      title={isAdmin ? "Notification Center & Escalations" : "My Task Reminders"} 
      subtitle={isAdmin ? "Full overview of critical SLA breaches and team-wide alerts." : "Your daily action items and lead updates."}
    >
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* At-Risk Leads Section for Admins */}
        {isAdmin && atRiskLeads.length > 0 && (
          <div className="card-surface overflow-hidden border-danger/20 shadow-lg shadow-danger/5">
            <div className="px-6 py-4 border-b border-danger/10 bg-danger/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-danger" />
                <div className="text-[15px] font-bold text-danger uppercase tracking-tight">Active Escalations ({atRiskLeads.length})</div>
              </div>
              <div className="text-[11px] font-medium text-danger italic">These leads require immediate management intervention</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-border">
                  <tr className="text-[10px] uppercase tracking-widest text-slate-500">
                    <th className="px-6 py-3 font-bold">Lead ID</th>
                    <th className="px-6 py-3 font-bold">Assignee</th>
                    <th className="px-6 py-3 font-bold">Risk Reason</th>
                    <th className="px-6 py-3 text-right font-bold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {atRiskLeads.map(l => (
                    <tr key={l.id} className="hover:bg-danger/[0.02] transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-[13px] font-bold num">{l.id}</div>
                        <div className="text-[11px] text-muted-foreground">{l.name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-[13px] font-medium text-slate-700">{l.assignee}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-danger/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-danger">
                          {l.atRisk}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/leads/${l.id}`} className="inline-flex items-center gap-1.5 rounded-md bg-danger text-white px-3 py-1.5 text-[11px] font-bold hover:bg-danger/90 transition-all uppercase tracking-tight shadow-sm shadow-danger/20">
                          Resolve Now <ArrowRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Live Notification Feed */}
        <div className="card-surface overflow-hidden">
          <div className="px-6 py-4 border-b border-border/70 flex items-center justify-between bg-white">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-accent" />
              <div className="text-[15px] font-bold">Notification History</div>
              <span className="bg-slate-100 text-slate-500 text-[10px] px-2 py-0.5 rounded-full font-bold num">
                {filtered.length}
              </span>
            </div>
            
            {filtered.length > 0 && (
              <button 
                onClick={clearAllNotifications}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground hover:text-danger transition-colors uppercase tracking-widest"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear All History
              </button>
            )}
          </div>
          
          {filtered.length === 0 ? (
            <div className="p-20 text-center flex flex-col items-center justify-center grayscale opacity-20">
              <Bell className="h-12 w-12 mb-4" />
              <p className="text-[14px] italic font-medium">No active notifications right now.</p>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-border/60 max-h-[600px] overflow-auto">
                {paginatedNotifications.map((n, i) => (
                  <li key={n.id || i} className="px-6 py-5 flex items-start gap-4 hover:bg-slate-50 transition-colors group">
                    <div className={cn(
                      "mt-1.5 h-2 w-2 rounded-full shrink-0 shadow-sm",
                      n.level === "danger" ? "bg-danger animate-pulse" : 
                      n.level === "warning" ? "bg-warning" : "bg-accent"
                    )} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-medium text-slate-800 leading-normal">{n.text}</div>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter opacity-60 flex items-center gap-1.5">
                          <Clock className="h-3 w-3" /> {n.time.includes("T") ? new Date(n.time).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : n.time}
                        </div>
                        {n.leadId && (
                          <Link href={`/leads/${n.leadId}`} className="text-[10px] font-bold text-accent hover:underline uppercase tracking-widest">
                            View Lead {n.leadId}
                          </Link>
                        )}
                      </div>
                    </div>
                    <button 
                      onClick={() => markNotificationAsRead(n.id)}
                      className="p-2 text-slate-400 hover:text-danger hover:bg-danger/10 rounded-md transition-all opacity-0 group-hover:opacity-100"
                      title="Delete Notification"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>

              {/* Pagination Footer */}
              <div className="px-6 py-4 bg-slate-50/50 border-t border-border flex items-center justify-between">
                <div className="text-[12px] text-muted-foreground font-medium">
                  Page <span className="text-slate-900 font-bold">{currentPage}</span> of <span className="text-slate-900 font-bold">{totalPages}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-md border border-border bg-white hover:bg-slate-50 disabled:opacity-30 transition-all"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-md border border-border bg-white hover:bg-slate-50 disabled:opacity-30 transition-all"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="text-center p-4">
          <p className="text-[11px] text-muted-foreground italic leading-relaxed">
            Note: The notification history is capped at 100 entries to ensure maximum performance. 
            Once you "Resolve" a risk on a lead, the escalation will disappear from the top section automatically.
          </p>
        </div>
      </div>
    </AppShell>
  );
};

export default Notifications;
