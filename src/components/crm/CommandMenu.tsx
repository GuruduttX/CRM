"use client";

import { useEffect, useState } from "react";
import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { Search, Home, Users, FileText, Settings, LayoutDashboard, UserCog, Workflow } from "lucide-react";
import { useLeads } from "@/lib/lead-context";

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { leads } = useLeads();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-background/60 backdrop-blur-md animate-in fade-in duration-200" onClick={() => setOpen(false)}>
      <div 
        className="w-full max-w-2xl bg-card rounded-xl shadow-2xl overflow-hidden border border-border/50 animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <Command className="w-full h-full flex flex-col" label="Global Command Menu">
          <div className="flex items-center px-4 py-3 border-b border-border/50">
            <Search className="w-5 h-5 text-muted-foreground mr-3" />
            <Command.Input 
              autoFocus
              className="flex-1 bg-transparent border-none outline-none text-[15px] placeholder:text-muted-foreground" 
              placeholder="Type a command or search leads..." 
            />
            <div className="text-[10px] bg-secondary px-1.5 py-0.5 rounded font-medium text-muted-foreground border border-border/50 tracking-wider">ESC</div>
          </div>
          
          <Command.List className="max-h-[350px] overflow-y-auto p-2">
            <Command.Empty className="py-6 text-center text-sm text-muted-foreground">No results found.</Command.Empty>
            
            <Command.Group heading={<div className="px-3 py-1.5 text-[11px] font-semibold text-muted-foreground tracking-wider uppercase">Navigation</div>}>
              <Command.Item 
                onSelect={() => runCommand(() => router.push("/"))}
                className="flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer text-sm text-foreground hover:bg-secondary/70 aria-selected:bg-accent aria-selected:text-white group transition-colors"
              >
                <LayoutDashboard className="w-4 h-4 text-muted-foreground group-aria-selected:text-white/80" /> Dashboard
              </Command.Item>
              <Command.Item 
                onSelect={() => runCommand(() => router.push("/leads"))}
                className="flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer text-sm text-foreground hover:bg-secondary/70 aria-selected:bg-accent aria-selected:text-white group transition-colors"
              >
                <Users className="w-4 h-4 text-muted-foreground group-aria-selected:text-white/80" /> View All Leads
              </Command.Item>
              <Command.Item 
                onSelect={() => runCommand(() => router.push("/automation"))}
                className="flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer text-sm text-foreground hover:bg-secondary/70 aria-selected:bg-accent aria-selected:text-white group transition-colors"
              >
                <Workflow className="w-4 h-4 text-muted-foreground group-aria-selected:text-white/80" /> Automation Rules
              </Command.Item>
            </Command.Group>

            {leads.length > 0 && (
              <Command.Group heading={<div className="px-3 py-1.5 mt-2 text-[11px] font-semibold text-muted-foreground tracking-wider uppercase">Recent Leads</div>}>
                {leads.slice(0, 5).map(lead => (
                  <Command.Item 
                    key={lead.id}
                    onSelect={() => runCommand(() => router.push(`/leads/${lead.id}`))}
                    className="flex items-center justify-between px-3 py-2.5 rounded-md cursor-pointer text-sm text-foreground hover:bg-secondary/70 aria-selected:bg-accent aria-selected:text-white group transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <UserCog className="w-4 h-4 text-muted-foreground group-aria-selected:text-white/80" />
                      <span>{lead.name}</span>
                    </div>
                    <span className="text-[11px] text-muted-foreground group-aria-selected:text-white/60 font-mono">{lead.id}</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}
            
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
