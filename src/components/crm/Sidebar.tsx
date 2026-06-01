"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, UserCog, Plug, BarChart3, Bell, Workflow, ShieldCheck, Settings, MessageSquare, User, LayoutTemplate } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLeads } from "@/lib/lead-context";
import { getDashboardPath, useRole } from "@/lib/role-context";

const items = [
  { to: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/profile", icon: User, label: "Profile" },
  { to: "/leads", icon: Users, label: "Leads" },
  { to: "/employees", icon: UserCog, label: "Employees" },
  { to: "/integrations", icon: Plug, label: "Integrations" },
  { to: "/templates", icon: LayoutTemplate, label: "Templates" },
  { to: "/automation", icon: Workflow, label: "Automation" },
  { to: "/reports", icon: BarChart3, label: "Reports" },
  { to: "/audit", icon: ShieldCheck, label: "Audit & Tracking" },
  { to: "/content", icon: MessageSquare, label: "Content" },
  { to: "/notifications", icon: Bell, label: "Notifications" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { role } = useRole();
  const { notifications } = useLeads();
  const dashboardPath = getDashboardPath(role);

  const isAdmin = role === "Admin / Owner" || role === "Team Leader";
  const filteredAlerts = notifications.filter(n => isAdmin ? n.type === 'admin' : n.type === 'emp');

  const filteredItems = items.filter(it => {
    if (it.label === "Employees" && role === "Sales Executive") return false;
    if (it.label === "Templates" && role === "Sales Executive") return false;
    if (it.label === "Integrations" && role !== "Admin / Owner") return false;
    if (it.label === "Automation" && role !== "Admin / Owner") return false;
    if (it.label === "Audit & Tracking" && role === "Sales Executive") return false;
    if (it.label === "Content" && (role === "Admin / Owner" || role === "Team Leader")) return false;
    return true;
  });

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col bg-sidebar/95 backdrop-blur-xl text-sidebar-foreground border-r border-white/5 overflow-hidden z-20 shadow-2xl relative">
      <div className="px-5 pt-5 pb-6">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-md bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold text-sm">
            E
          </div>
          <div className="leading-tight">
            <div className="text-[13px] font-semibold text-white">Experience My India</div>
            <div className="text-[10.5px] text-sidebar-foreground/60 tracking-wide uppercase">Centralized CRM</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-2.5 overflow-y-auto">
        <div className="px-2.5 pb-1.5 text-[10px] uppercase tracking-wider text-sidebar-foreground/40">
          Workspace
        </div>
        <ul className="space-y-0.5">
          {filteredItems.map((it) => {
            const href = it.to === "dashboard" ? dashboardPath : it.to;
            const active = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors",
                    active
                      ? "bg-sidebar-accent text-white"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-white"
                  )}
                >
                  <it.icon className={cn("h-4 w-4", active ? "text-accent" : "text-sidebar-foreground/70 group-hover:text-white")} />
                  <span>{it.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

      </nav>

      <div className="m-3 rounded-md border border-sidebar-border/80 bg-sidebar-accent/40 p-3">
        <div className="text-[10.5px] uppercase tracking-wider text-sidebar-foreground/60">The 3 Laws</div>
        <ul className="mt-1.5 space-y-1 text-[11.5px] leading-snug text-sidebar-foreground/85">
          <li>• Contact within <span className="text-accent font-medium">10 minutes</span></li>
          <li>• Every action timestamped</li>
          <li>• Risky leads alert admin</li>
        </ul>
      </div>

      <div className="px-3 pb-3">

        <Link
          href="/settings"
          className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-white transition-colors"
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>
        <button 
          className="w-full mt-2 flex justify-between items-center bg-sidebar-accent/30 hover:bg-sidebar-accent/60 border border-white/5 rounded-md px-3 py-1.5 text-[11px] text-sidebar-foreground/70 transition-colors"
          onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
        >
          <span>Search CRM...</span>
          <div className="flex items-center gap-1 font-mono text-[10px] bg-sidebar-background/50 px-1.5 py-0.5 rounded border border-white/5">
            <span>⌘</span><span>K</span>
          </div>
        </button>
      </div>
    </aside>
  );
}
