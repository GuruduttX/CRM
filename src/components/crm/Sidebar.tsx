import { NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, UserCog, Plug, BarChart3, Bell, Workflow, ShieldCheck, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/leads", icon: Users, label: "Leads" },
  { to: "/employees", icon: UserCog, label: "Employees" },
  { to: "/integrations", icon: Plug, label: "Integrations" },
  { to: "/automation", icon: Workflow, label: "Automation" },
  { to: "/reports", icon: BarChart3, label: "Reports" },
  { to: "/notifications", icon: Bell, label: "Notifications" },
  { to: "/audit", icon: ShieldCheck, label: "Audit & Tracking" },
];

export function Sidebar() {
  const { pathname } = useLocation();
  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      <div className="px-5 pt-5 pb-6">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-md bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold">
            E
          </div>
          <div className="leading-tight">
            <div className="text-[13px] font-semibold text-white">Experience My India</div>
            <div className="text-[10.5px] text-sidebar-foreground/60 tracking-wide uppercase">Centralized CRM</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-2.5">
        <div className="px-2.5 pb-1.5 text-[10px] uppercase tracking-wider text-sidebar-foreground/40">
          Workspace
        </div>
        <ul className="space-y-0.5">
          {items.map((it) => {
            const active = pathname === it.to;
            return (
              <li key={it.to}>
                <NavLink
                  to={it.to}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors",
                    active
                      ? "bg-sidebar-accent text-white"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-white"
                  )}
                >
                  <it.icon className={cn("h-4 w-4", active ? "text-accent" : "text-sidebar-foreground/70 group-hover:text-white")} />
                  <span>{it.label}</span>
                </NavLink>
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
        <NavLink
          to="/settings"
          className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-white"
        >
          <Settings className="h-4 w-4" />
          Settings
        </NavLink>
      </div>
    </aside>
  );
}
