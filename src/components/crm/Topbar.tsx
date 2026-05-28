import { Search, Bell, Plus, LogOut } from "lucide-react";
import Link from "next/link";
import { Avatar } from "./Avatar";
import { useRole } from "@/lib/role-context";
import { useLeads } from "@/lib/lead-context";
import { employees } from "@/lib/crm-data";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface Props {
  title: string;
  subtitle?: string;
}

export function Topbar({ title, subtitle }: Props) {
  const { user, role, meId, logout } = useRole();
  const router = useRouter();
  const { addLead, notifications } = useLeads();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "", email: "", source: "Walk-in" as any });

  const me = employees.find((e) => e.id === meId) ?? employees[0];
  const initials = role === "Admin / Owner" ? "MA" : role === "Team Leader" ? "VS" : me.initials;
  const displayName = user?.name ?? (role === "Admin / Owner" ? "Master Admin" : role === "Team Leader" ? "Vikram Singh" : me.name);

  const filteredNotifications = notifications.filter(n => 
    role === "Admin / Owner" || role === "Team Leader" ? n.type === 'admin' : n.type === 'emp'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;
    
    // Auto-assign if Sales Executive
    const assignee = role === "Sales Executive" ? displayName : undefined;
    addLead(formData, assignee);
    
    setFormData({ name: "", phone: "", email: "", source: "Walk-in" });
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="flex h-14 items-center gap-3 px-6">
        <div className="min-w-0">
          <h1 className="text-[15px] font-semibold tracking-tight truncate">{title}</h1>
          {subtitle && (
            <p className="text-[11.5px] text-muted-foreground truncate">{subtitle}</p>
          )}
        </div>


        <div className="ml-auto flex items-center gap-2">
          {/* ... Search ... */}
          <div className="relative hidden md:block">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              placeholder="Search leads, employees, lead ID…"
              className="h-9 w-64 rounded-md border border-input bg-card pl-8 pr-2 text-[13px] outline-none focus:border-ring focus:ring-2 focus:ring-ring/20 transition"
            />
          </div>

          <Link 
            href="/notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-border/80 bg-card hover:bg-secondary transition"
          >
            <Bell className="h-4 w-4" />
            {filteredNotifications.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">
                {filteredNotifications.length}
              </span>
            )}
          </Link>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <button className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-[12.5px] font-medium text-primary-foreground hover:opacity-90 transition">
                <Plus className="h-3.5 w-3.5" />
                New Lead
              </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>Create New Lead</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Customer Name</Label>
                    <Input 
                      id="name" 
                      placeholder="e.g. Rahul Sharma" 
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input 
                      id="phone" 
                      placeholder="+91 98765 43210" 
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input 
                      id="email" 
                      type="email"
                      placeholder="customer@example.com" 
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="source">Lead Source</Label>
                    <Select 
                      value={formData.source} 
                      onValueChange={(v) => setFormData({ ...formData, source: v })}
                    >
                      <SelectTrigger id="source">
                        <SelectValue placeholder="Select source" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Ayodhya CRM">Ayodhya CRM</SelectItem>
                        <SelectItem value="Varanasi CRM">Varanasi CRM</SelectItem>
                        <SelectItem value="Instagram CRM">Instagram CRM</SelectItem>
                        <SelectItem value="WhatsApp CRM">WhatsApp CRM</SelectItem>
                        <SelectItem value="Walk-in">Walk-in</SelectItem>
                        <SelectItem value="Reference">Reference</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" className="w-full">Create Lead</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <div className="ml-1 flex items-center gap-2 pl-2 border-l border-border/70">
            <Avatar initials={initials} tone="accent" />
            <div className="hidden lg:block text-[12px] leading-tight">
              <div className="font-medium">{displayName}</div>
              <div className="text-muted-foreground text-[11px]">{role}</div>
            </div>
            <button
              onClick={() => {
                logout();
                router.push("/");
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border/80 bg-card px-2.5 text-[12px] text-muted-foreground hover:bg-secondary hover:text-foreground"
              title="Logout"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
