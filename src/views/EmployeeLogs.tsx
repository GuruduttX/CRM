"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/crm/AppShell";
import { LeadTable } from "@/components/crm/LeadTable";
import { StatCard } from "@/components/crm/StatCard";
import { useLeads } from "@/lib/lead-context";
import { employees } from "@/lib/crm-data";
import { useRole } from "@/lib/role-context";
import { 
  ClipboardList, CheckCircle2, Clock, Activity, 
  ArrowLeft, Phone, Send, AlertTriangle 
} from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/crm/Avatar";
import { cn } from "@/lib/utils";

const EmployeeLogs = () => {
  const { id } = useParams<{ id: string }>();
  const { leads } = useLeads();
  const { role: myRole } = useRole();

  const employee = employees.find(e => e.id === id);
  
  const relevantLeads = useMemo(() => {
    if (!employee) return [];
    if (employee.role === "Team Leader") {
      return leads.filter(l => l.assignedBy === employee.name);
    }
    if (employee.role === "Admin / Owner") {
      // Admins see leads they've interacted with or assigned
      return leads.filter(l => l.assignedBy === employee.name || l.timeline.some(t => t.by === employee.name));
    }
    return leads.filter(l => l.assignee === employee.name);
  }, [employee, leads]);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const totalPages = Math.ceil(relevantLeads.length / pageSize) || 1;
  const paginatedLeads = relevantLeads.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const stats = useMemo(() => {
    const total = relevantLeads.length;
    const active = relevantLeads.filter(l => !["CONFIRMED", "LOST"].includes(l.status)).length;
    const completed = relevantLeads.filter(l => l.status === "CONFIRMED").length;
    const lost = relevantLeads.filter(l => l.status === "LOST").length;
    const overdue = relevantLeads.filter(l => l.slaMinutesLeft < 0 && !["CONFIRMED", "LOST"].includes(l.status)).length;
    const calls = relevantLeads.reduce((acc, l) => acc + l.attempts, 0);
    const totalFinished = completed + lost;
    const convRate = totalFinished > 0 ? ((completed / totalFinished) * 100).toFixed(1) : "0.0";

    return { total, active, completed, lost, overdue, calls, convRate };
  }, [relevantLeads]);

  if (!employee) {
    return (
      <AppShell title="Not Found">
        <div className="p-20 text-center">Employee not found.</div>
      </AppShell>
    );
  }

  return (
    <AppShell 
      title={`${employee.name}'s Performance Logs`}
      subtitle={employee.role === "Team Leader" ? `Leads managed & assigned by ${employee.name}` : `Full activity history for ${employee.name}`}
    >
      <div className="mb-6 flex items-center gap-4">
        <Link href="/employees" className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border/80 bg-card hover:bg-secondary transition">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex items-center gap-3">
          <Avatar initials={employee.initials} tone="accent" className="h-12 w-12 text-[15px]" />
          <div>
            <div className="text-[18px] font-bold text-slate-900">{employee.name}</div>
            <div className="text-[12px] text-muted-foreground font-medium">{employee.role} · ID {employee.id}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard label={employee.role === "Team Leader" ? "Assigned By Him" : "Assigned To Him"} value={stats.total} tone="default" icon={<ClipboardList className="h-4 w-4" />} />
        <StatCard label="Currently Active" value={stats.active} tone="info" icon={<Activity className="h-4 w-4" />} />
        <StatCard label="Success (Conv.)" value={stats.completed} tone="success" icon={<CheckCircle2 className="h-4 w-4" />} />
        <StatCard label="Lost Leads" value={stats.lost} tone="danger" icon={<Phone className="h-4 w-4" />} />
        <StatCard label="Overdue Now" value={stats.overdue} tone={stats.overdue > 0 ? "danger" : "warning"} icon={<Clock className="h-4 w-4" />} />
      </div>

      <div className="space-y-6">
        <div className="card-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-slate-50/50">
            <h3 className="text-[14px] font-bold">Live Lead Portfolio</h3>
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">{relevantLeads.length} total entries</span>
          </div>
          <LeadTable rows={paginatedLeads} />
          
          <div className="p-4 border-t border-border flex items-center justify-between">
            <div className="text-[12px] text-muted-foreground">
              Page <span className="font-bold text-foreground">{currentPage}</span> of {totalPages}
            </div>
            <div className="flex items-center gap-1">
              <button 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => prev - 1)}
                className="h-8 px-3 rounded-md border border-border/80 bg-card text-[11px] font-bold uppercase disabled:opacity-30 hover:bg-secondary transition"
              >
                Prev
              </button>
              <button 
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => prev + 1)}
                className="h-8 px-3 rounded-md border border-border/80 bg-card text-[11px] font-bold uppercase disabled:opacity-30 hover:bg-secondary transition"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="card-surface">
            <div className="px-5 py-4 border-b border-border flex items-center gap-2">
              <Activity className="h-4 w-4 text-accent" />
              <h3 className="text-[14px] font-bold">
                {employee.role === "Team Leader" ? "Management Audit Logs" : "Activity Log Details"}
              </h3>
            </div>
            <div className="p-0">
              <table className="w-full text-left text-[13px]">
                <thead className="bg-slate-50/50 text-[10px] uppercase tracking-wider text-muted-foreground border-b">
                  <tr>
                    <th className="px-5 py-3 font-bold">{employee.role === "Team Leader" ? "Management Action" : "Action Taken"}</th>
                    <th className="px-5 py-3 font-bold">Lead ID</th>
                    <th className="px-5 py-3 font-bold">Context</th>
                    <th className="px-5 py-3 text-right font-bold">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {relevantLeads.flatMap(l => l.timeline.filter(t => t.by === employee.name).map(t => ({ ...t, leadId: l.id, status: l.status, assignee: l.assignee }))).sort((a, b) => b.time.localeCompare(a.time)).slice(0, 10).map((log, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3 font-medium text-slate-800">{log.label}</td>
                      <td className="px-5 py-3 font-bold text-accent num">
                        <Link href={`/leads/${log.leadId}`}>{log.leadId}</Link>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-[11px] text-muted-foreground font-medium italic">
                          {employee.role === "Team Leader" ? `Delegated to ${log.assignee}` : `Outcome: ${log.status}`}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right text-muted-foreground num">{log.time}</td>
                    </tr>
                  ))}
                  {relevantLeads.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-10 text-center text-muted-foreground italic">No management logs recorded</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card-surface">
            <div className="px-5 py-4 border-b border-border flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              <h3 className="text-[14px] font-bold">
                {employee.role === "Team Leader" ? "Team Oversight Summary" : "Performance Summary"}
              </h3>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-accent/5 border border-accent/10">
                <div className="text-[13px] font-medium">
                  {employee.role === "Team Leader" ? "Delegation Success Rate" : "Conversion Rate Accuracy"}
                </div>
                <div className="text-[18px] font-bold text-accent num">{stats.convRate}%</div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-success/5 border border-success/10 text-center">
                  <div className="text-[10px] uppercase tracking-widest text-success font-bold mb-1">
                    {employee.role === "Team Leader" ? "Team Success" : "Success"}
                  </div>
                  <div className="text-[20px] font-bold text-success num">{stats.completed}</div>
                </div>
                <div className="p-4 rounded-xl bg-danger/5 border border-danger/10 text-center">
                  <div className="text-[10px] uppercase tracking-widest text-danger font-bold mb-1">
                    {employee.role === "Team Leader" ? "Team Lost" : "Lost"}
                  </div>
                  <div className="text-[20px] font-bold text-danger num">{stats.lost}</div>
                </div>
              </div>
              
              {employee.role !== "Team Leader" ? (
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="text-[12px] font-medium text-slate-600">Total Calls Logged</div>
                  <div className="text-[14px] font-bold num">{stats.calls}</div>
                </div>
              ) : (
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="text-[12px] font-medium text-slate-600">Avg. Assignment Speed</div>
                  <div className="text-[14px] font-bold text-accent font-medium">Under 2 mins</div>
                </div>
              )}
              
              <p className="text-[11px] text-muted-foreground leading-relaxed italic">
                {employee.role === "Team Leader" 
                  ? `This summary reflects the performance of all leads assigned BY ${employee.name.split(" ")[0]}.`
                  : `Performance data is synced in real-time with the central CRM. Any action taken by ${employee.name.split(" ")[0]} updates this dashboard instantly.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default EmployeeLogs;
