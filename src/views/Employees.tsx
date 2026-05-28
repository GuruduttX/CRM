"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/crm/AppShell";
import { Avatar } from "@/components/crm/Avatar";
import { employees } from "@/lib/crm-data";
import { useLeads } from "@/lib/lead-context";
import { useRole } from "@/lib/role-context";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { ClipboardList, CheckCircle2, Clock, Activity, ArrowRight } from "lucide-react";

import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { UserPlus, Plus } from "lucide-react";
import { toast } from "sonner";

const Employees = () => {
  const { role, user, users, addUser } = useRole();
  const { leads, empStatuses } = useLeads();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "Sales Executive" as any });

  const filteredEmployees = useMemo(() => {
    // Convert users to employee-like objects for the UI
    const allEmps = users.map(u => ({
      id: u.meId,
      name: u.name,
      role: u.role,
      initials: u.name.split(" ").map(n => n[0]).join("").toUpperCase(),
      status: empStatuses[u.name] || "Available",
    }));

    if (role === "Team Leader") {
      return allEmps.filter(e => e.role === "Sales Executive");
    }
    return allEmps; // Master Admin sees everyone
  }, [users, role]);

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      toast.error("All fields are required");
      return;
    }

    const success = addUser(formData);
    if (success) {
      toast.success("Employee Added Successfully");
      setOpen(false);
      setFormData({ name: "", email: "", password: "", role: "Sales Executive" });
    } else {
      toast.error("Email already exists");
    }
  };

  return (
    <AppShell 
      title="Employees & Performance" 
      subtitle={role === "Team Leader" ? "Managing your sales team workload and status." : "Full workforce oversight and capacity planning."}
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-[14px] font-bold uppercase tracking-widest text-slate-500">Active Workforce</h2>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 h-10 px-4 text-[12px] font-bold shadow-md">
              <UserPlus className="h-4 w-4" /> Add New Employee
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <form onSubmit={handleAddEmployee}>
              <DialogHeader>
                <DialogTitle>Add New Employee</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="emp-name">Full Name</Label>
                  <Input 
                    id="emp-name" 
                    placeholder="e.g. John Doe" 
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="emp-email">Email Address</Label>
                  <Input 
                    id="emp-email" 
                    type="email"
                    placeholder="john@example.com" 
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="emp-pass">Initial Password</Label>
                  <Input 
                    id="emp-pass" 
                    type="password"
                    placeholder="••••••••" 
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="emp-role">Role</Label>
                  <Select 
                    value={formData.role} 
                    onValueChange={(v) => setFormData({ ...formData, role: v })}
                  >
                    <SelectTrigger id="emp-role">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Sales Executive">Sales Executive (Employee)</SelectItem>
                      {role === "Admin / Owner" && (
                        <SelectItem value="Team Leader">Team Leader</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="text-[11px] text-muted-foreground bg-slate-50 p-2 rounded border border-border">
                  Added by: <b>{user?.name}</b> ({role})
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full">Create Account</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredEmployees.map((e) => {
          const empLeads = leads.filter(l => l.assignee === e.name);
          const assigned = empLeads.length;
          const completed = empLeads.filter(l => l.status === "CONFIRMED").length;
          const pending = empLeads.filter(l => !["CONFIRMED", "LOST"].includes(l.status)).length;
          const workloadPct = (pending / 5) * 100;

          return (
            <div key={e.id} className="card-surface p-5 group hover:shadow-lg transition-shadow border-transparent hover:border-accent/20 border">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar initials={e.initials} tone="accent" className="h-10 w-10 text-[13px]" />
                  <div>
                    <div className="font-bold text-[15px]">{e.name}</div>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-bold">{e.role}</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={cn(
                    "inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest rounded-full border px-2 py-0.5",
                    e.status === "Available" ? "bg-success/10 border-success/20 text-success" :
                    e.status === "Busy" ? "bg-warning/10 border-warning/20 text-warning" : "bg-muted border-border text-muted-foreground"
                  )}>
                    <span className={cn("h-1.5 w-1.5 rounded-full", 
                      e.status === "Available" ? "bg-success" :
                      e.status === "Busy" ? "bg-warning" : "bg-muted-foreground"
                    )} />
                    {e.status}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-muted-foreground font-bold mb-1.5">
                    <span>Current Workload</span>
                    <span className={cn("num", pending >= 5 ? "text-danger" : "text-foreground")}>{pending} / 5</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={cn("h-full transition-all duration-500", pending >= 5 ? "bg-danger" : "bg-accent")}
                      style={{ width: `${Math.min(workloadPct, 100)}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <MiniStat label="Assigned" value={assigned} icon={<ClipboardList className="h-3 w-3" />} />
                  <MiniStat label="Pending" value={pending} tone="warning" icon={<Clock className="h-3 w-3" />} />
                  <MiniStat label="Completed" value={completed} tone="success" icon={<CheckCircle2 className="h-3 w-3" />} />
                </div>

                <Link 
                  href={`/employees/${e.id}`}
                  className="w-full mt-2 py-2 rounded-md bg-slate-50 border border-slate-200 text-[12px] font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition flex items-center justify-center gap-1.5"
                >
                  View Performance Logs <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
};

const MiniStat = ({ label, value, tone, icon }: any) => (
  <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
    <div className="flex items-center gap-1 text-[9px] uppercase tracking-tighter text-muted-foreground font-bold mb-1">
      {icon} {label}
    </div>
    <div className={cn(
      "text-[15px] font-bold num",
      tone === 'success' ? "text-success" : tone === 'warning' ? "text-warning" : "text-slate-900"
    )}>{value}</div>
  </div>
);

export default Employees;
