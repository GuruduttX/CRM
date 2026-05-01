import { Search, Bell, Plus, ChevronsUpDown } from "lucide-react";
import { Avatar } from "./Avatar";
import { useRole, Role } from "@/lib/role-context";
import { employees } from "@/lib/crm-data";

interface Props {
  title: string;
  subtitle?: string;
}

const ROLES: Role[] = ["Admin / Owner", "Team Leader", "Sales Executive"];

export function Topbar({ title, subtitle }: Props) {
  const { role, setRole, meId, setMeId } = useRole();
  const me = employees.find((e) => e.id === meId) ?? employees[0];
  const initials = role === "Admin / Owner" ? "OW" : role === "Team Leader" ? "TL" : me.initials;
  const displayName = role === "Admin / Owner" ? "Owner" : role === "Team Leader" ? "Vikram Singh" : me.name;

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
          <div className="relative hidden md:block">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              placeholder="Search leads, employees, lead ID…"
              className="h-9 w-64 rounded-md border border-input bg-card pl-8 pr-2 text-[13px] outline-none focus:border-ring focus:ring-2 focus:ring-ring/20 transition"
            />
          </div>

          <button className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-border/80 bg-card hover:bg-secondary transition">
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-destructive" />
          </button>

          <button className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-[12.5px] font-medium text-primary-foreground hover:opacity-90 transition">
            <Plus className="h-3.5 w-3.5" />
            New Lead
          </button>

          {/* Role switcher */}
          <div className="ml-1 flex items-center gap-2 pl-2 border-l border-border/70">
            <Avatar initials={initials} tone="accent" />
            <div className="hidden lg:block text-[12px] leading-tight">
              <div className="font-medium">{displayName}</div>
              <div className="text-muted-foreground text-[11px]">{role}</div>
            </div>
            <div className="relative">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="appearance-none h-8 pl-2.5 pr-7 text-[12px] rounded-md border border-border/80 bg-card hover:bg-secondary cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring/20"
                title="Switch role"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <ChevronsUpDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            </div>
            {role === "Sales Executive" && (
              <div className="relative">
                <select
                  value={meId}
                  onChange={(e) => setMeId(e.target.value)}
                  className="appearance-none h-8 pl-2.5 pr-7 text-[12px] rounded-md border border-border/80 bg-card hover:bg-secondary cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring/20"
                  title="View as employee"
                >
                  {employees
                    .filter((e) => e.role === "Sales Executive")
                    .map((e) => (
                      <option key={e.id} value={e.id}>{e.name}</option>
                    ))}
                </select>
                <ChevronsUpDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
