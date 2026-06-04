"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Calculator, 
  LayoutTemplate, 
  Map, 
  Briefcase, 
  Image as ImageIcon, 
  ShieldCheck, 
  Settings, 
  LogOut,
  ChevronDown,
  ChevronRight,
  ArrowLeft
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useCmsAuth } from "@/lib/cms-auth";

type NavItem = {
  title: string;
  icon: any;
  href?: string;
  children?: { title: string; href: string }[];
};

const navItems: NavItem[] = [
  { title: "Dashboard", icon: LayoutDashboard, href: "/cms" },
  {
    title: "Costing & Services",
    icon: Calculator,
    children: [
      { title: "Hotels & Accommodations", href: "/cms/costing/hotels" },
      { title: "Hotel Extra Services", href: "/cms/costing/hotel-services" },
      { title: "Transport", href: "/cms/costing/transport" },
      { title: "Transport Extra Services", href: "/cms/costing/transport-services" },
      { title: "Trip Extra Services", href: "/cms/costing/trip-services" },
    ],
  },
  { title: "Header Images", icon: ImageIcon, href: "/cms/media" },
  { title: "Company Offices", icon: Map, href: "/cms/offices" },
  { title: "Users", icon: ShieldCheck, href: "/cms/security/users" },
  { title: "Settings", icon: Settings, href: "/cms/settings" },
];

export function CmsSidebar() {
  const pathname = usePathname();
  const { user } = useCmsAuth();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    "Costing & Services": true,
  });

  const toggleGroup = (title: string) => {
    setOpenGroups(prev => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col bg-slate-900 text-slate-300 border-r border-slate-800 overflow-hidden z-20 shadow-2xl relative h-screen">
      <div className="px-5 pt-6 pb-6 border-b border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-md bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-blue-900/20">
            C
          </div>
          <div className="leading-tight">
            <div className="text-[14px] font-semibold text-white tracking-wide">CMS Admin</div>
            <div className="text-[10.5px] text-slate-400 tracking-wider uppercase mt-0.5">Enterprise Portal</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 overflow-y-auto custom-scrollbar">
        <ul className="space-y-1">
          {navItems.map((item) => {
            if (item.title === "Users" && user?.role !== "CMS Admin") {
              return null;
            }

            if (item.children) {
              const isOpen = openGroups[item.title];
              const isActiveGroup = item.children.some(child => pathname === child.href);
              
              return (
                <li key={item.title} className="mb-1">
                  <button
                    onClick={() => toggleGroup(item.title)}
                    className={cn(
                      "w-full flex items-center justify-between gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-colors",
                      isActiveGroup && !isOpen
                        ? "text-blue-400 bg-blue-500/10"
                        : "text-slate-300 hover:text-white hover:bg-slate-800/50"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <item.icon className={cn("h-4 w-4", isActiveGroup ? "text-blue-400" : "text-slate-500")} />
                      <span>{item.title}</span>
                    </div>
                    {isOpen ? <ChevronDown className="h-3.5 w-3.5 text-slate-500" /> : <ChevronRight className="h-3.5 w-3.5 text-slate-500" />}
                  </button>
                  
                  {isOpen && (
                    <ul className="mt-1 mb-2 ml-4 pl-4 border-l border-slate-800 space-y-1">
                      {item.children.map((child) => {
                        const active = pathname === child.href;
                        return (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              className={cn(
                                "flex items-center rounded-md px-3 py-1.5 text-[12.5px] transition-colors relative",
                                active
                                  ? "text-blue-400 bg-blue-500/10 font-medium"
                                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                              )}
                            >
                              {active && <div className="absolute left-[-17px] top-1/2 -translate-y-1/2 w-1 h-3 rounded-r-full bg-blue-500" />}
                              <span>{child.title}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            }

            const active = pathname === item.href;
            return (
              <li key={item.title}>
                <Link
                  href={item.href!}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-blue-600 text-white shadow-md shadow-blue-900/20"
                      : "text-slate-300 hover:bg-slate-800/50 hover:text-white"
                  )}
                >
                  <item.icon className={cn("h-4 w-4", active ? "text-blue-200" : "text-slate-500 group-hover:text-slate-300")} />
                  <span>{item.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-800/50 bg-slate-900/80 backdrop-blur-md">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-slate-500" />
          Back to CRM
        </Link>
      </div>
    </aside>
  );
}
