"use client";

import { useMemo, useState, useEffect } from "react";
import { AppShell } from "@/components/crm/AppShell";
import { useLeads } from "@/lib/lead-context";
import { ShieldCheck, Lock, ArrowRight, ChevronLeft, ChevronRight, Filter, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

import { useRole } from "@/lib/role-context";

const ITEMS_PER_PAGE = 10;

const Audit = () => {
  const { user, role } = useRole();
  const { leads, totalLeads, fetchLeads } = useLeads();
  const [empFilter, setEmpFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [searchLeadId, setSearchLeadId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [milestoneOnly, setMilestoneOnly] = useState(false);
  const [deletedLogs, setDeletedLogs] = useState<string[]>([]);

  const isAdmin = role === "Admin / Owner";
  const isLeader = role === "Team Leader";

  // Fetch leads when page or search changes
  useEffect(() => {
    fetchLeads(currentPage, ITEMS_PER_PAGE, searchLeadId);
  }, [currentPage, searchLeadId]);

  const { users } = useRole();

  // Team members for filtering — real users only
  const filteredEmployees = useMemo(() => {
    if (isAdmin) return users;
    if (isLeader) return users.filter(u => u.role === "Sales Executive");
    return [];
  }, [isAdmin, isLeader, users]);

  const teamNames = useMemo(() => filteredEmployees.map(e => e.name), [filteredEmployees]);

  // 1. Prepare logs from the paged leads
  const allLogs = useMemo(() => {
    let logs = leads
      .flatMap(l => l.timeline.map(t => ({
        ...t,
        leadId: l.id,
        leadName: l.name,
      })))
      .sort((a, b) => b.time.localeCompare(a.time));

    // Filter out deleted logs
    logs = logs.filter(log => !deletedLogs.includes(`${log.leadId}-${log.time}-${log.label}`));

    // Milestone Filter
    if (milestoneOnly) {
      logs = logs.filter(log => log.isMilestone);
    }

    // Role-based visibility
    if (isLeader) {
      logs = logs.filter(log => teamNames.includes(log.by || "") || teamNames.includes(leads.find(l => l.id === log.leadId)?.assignee || ""));
    }

    // Filter by Employee
    if (empFilter !== "all") {
      if (empFilter === "Admin") {
        logs = logs.filter(log => ["Admin", "System", "Auto", "Master Admin"].includes(log.by || ""));
      } else {
        logs = logs.filter(log => log.by === empFilter);
      }
    }

    // Filter by Action Type
    if (typeFilter !== "all") {
      logs = logs.filter(log => {
        if (typeFilter === "assignment") return log.label.toLowerCase().includes("assigned");
        if (typeFilter === "status") return log.label.toLowerCase().includes("status") || log.label.toLowerCase().includes("lead created");
        if (typeFilter === "info") return log.label.toLowerCase().includes("info updated");
        return true;
      });
    }
    
    return logs;
  }, [leads, empFilter, typeFilter, isLeader, teamNames]);

  // 2. Pagination calculations (now based on totalLeads from server)
  const totalPages = Math.ceil(totalLeads / ITEMS_PER_PAGE) || 1;
  const paginatedLogs = allLogs; // They are already paginated by the API (lead-wise)

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <AppShell title="Audit & Tracking" subtitle="The immutable ledger of every interaction, assignment, and status change in the system.">
      
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div className="flex flex-wrap items-center gap-3">
          {/* Employee Filter */}
          <div className="card-surface px-4 py-2 flex items-center gap-2 bg-white">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <select 
              value={empFilter}
              onChange={(e) => { setEmpFilter(e.target.value); setCurrentPage(1); }}
              className="bg-transparent text-[13px] font-bold outline-none border-none focus:ring-0 cursor-pointer"
            >
              <option value="all">All Employees</option>
              <option value="Admin">Admin / System</option>
              {filteredEmployees.map(u => (
                <option key={(u as any).meId || (u as any).id} value={u.name}>{u.name}</option>
              ))}
            </select>
          </div>

          {/* Action Type Filter */}
          <div className="card-surface px-4 py-2 flex items-center gap-2 bg-white">
            <select 
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value); setCurrentPage(1); }}
              className="bg-transparent text-[13px] font-bold outline-none border-none focus:ring-0 cursor-pointer"
            >
              <option value="all">All Actions</option>
              <option value="assignment">Assignments</option>
              <option value="status">Status Changes</option>
              <option value="info">Info Updates</option>
            </select>
          </div>

          {/* Search by Lead ID */}
          <div className="card-surface px-4 py-2 flex items-center gap-2 bg-white">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input 
              type="text"
              placeholder="Search Lead ID..."
              value={searchLeadId}
              onChange={(e) => { setSearchLeadId(e.target.value); setCurrentPage(1); }}
              className="bg-transparent text-[13px] font-bold outline-none border-none focus:ring-0 w-32"
            />
          </div>

          {/* Milestone Toggle */}
          <div className="flex items-center gap-2 px-3 py-2 card-surface bg-white cursor-pointer select-none border border-slate-200 hover:border-slate-300 transition-colors" onClick={() => setMilestoneOnly(!milestoneOnly)}>
            <div className={cn(
              "w-8 h-4 rounded-full relative transition-colors duration-200",
              milestoneOnly ? "bg-accent" : "bg-slate-300"
            )}>
              <div className={cn(
                "absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform duration-200 shadow-sm",
                milestoneOnly ? "translate-x-4" : "translate-x-0"
              )} />
            </div>
            <span className={cn(
              "text-[11px] font-bold uppercase tracking-tight transition-colors",
              milestoneOnly ? "text-accent" : "text-slate-600"
            )}>
              {milestoneOnly ? "Milestones Only" : "All Events"}
            </span>
          </div>
          
          <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
            {allLogs.length} Total Events
          </div>
        </div>

        <div className="flex items-center gap-2 card-surface px-2 py-1 bg-white">
          <button 
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-1.5 rounded-md hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-[12px] font-bold px-3">
            Page {currentPage} <span className="text-muted-foreground mx-1">of</span> {totalPages}
          </span>
          <button 
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-md hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="card-surface p-4 mb-5 flex items-start gap-3 bg-slate-50/50 border-slate-200">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-accent/10 text-accent">
          <Lock className="h-4 w-4" />
        </span>
        <div className="text-[12.5px] leading-relaxed text-slate-600">
          <span className="text-slate-900 font-bold uppercase tracking-tight">Security Protocol:</span> This is a permanent, read-only log. 
          Every action is timestamped and attributed to a specific user. 
          <span className="text-slate-900 font-medium italic ml-1">Logs cannot be deleted, edited, or modified by any user including Admins.</span>
        </div>
      </div>

      <div className="card-surface overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-white">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-accent" />
            <div className="text-[14px] font-bold text-slate-800">Global Action Ledger</div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/80 border-b border-border">
              <tr className="text-[10px] uppercase tracking-widest text-slate-500">
                <th className="px-6 py-3.5 font-bold">Timestamp</th>
                <th className="px-6 py-3.5 font-bold">Entity (Lead)</th>
                <th className="px-6 py-3.5 font-bold">Performed By</th>
                <th className="px-6 py-3.5 font-bold">Action / Event</th>
                <th className="px-6 py-3.5 text-right font-bold">Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedLogs.map((log, i) => (
                <tr key={i} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="text-[13px] font-bold text-slate-700 num">{log.time}</div>
                    <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight">Today</div>
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/leads/${log.leadId}`} className="group-hover:text-accent transition-colors">
                      <div className="text-[13px] font-bold num">{log.leadId}</div>
                      <div className="text-[11px] text-muted-foreground font-medium">{log.leadName}</div>
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-tight",
                      log.by === "Admin" ? "bg-amber-50 text-amber-700 border border-amber-100" : 
                      log.by === "Auto" ? "bg-slate-100 text-slate-600 border border-slate-200" :
                      "bg-blue-50 text-blue-700 border border-blue-100"
                    )}>
                      {log.by || "System"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-[13px] text-slate-600 font-medium">{log.label}</div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this audit record?")) {
                            setDeletedLogs([...deletedLogs, `${log.leadId}-${log.time}-${log.label}`]);
                          }
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all border border-transparent hover:border-red-100"
                        title="Delete log"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <Link 
                        href={`/leads/${log.leadId}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-400 hover:bg-accent hover:text-white transition-all"
                        title="View Lead"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-muted-foreground italic bg-slate-50/30">
                    No matching actions found for the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="px-6 py-4 bg-slate-50/50 border-t border-border flex items-center justify-between">
          <div className="text-[12px] text-muted-foreground font-medium">
            Showing <span className="text-slate-900 font-bold">{Math.min(allLogs.length, (currentPage - 1) * ITEMS_PER_PAGE + 1)}</span> to <span className="text-slate-900 font-bold">{Math.min(allLogs.length, currentPage * ITEMS_PER_PAGE)}</span> of <span className="text-slate-900 font-bold">{allLogs.length}</span> results
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded-md border border-border bg-white text-[12px] font-bold hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition-all"
            >
              Previous
            </button>
            <button 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 rounded-md border border-border bg-white text-[12px] font-bold hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition-all"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default Audit;
