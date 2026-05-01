import { AppShell } from "@/components/crm/AppShell";
import { Bell, AlertTriangle, MessageSquare } from "lucide-react";

const adminAlerts = [
  { time: "2 min ago", text: "Lead EMI-10421 untouched > 10 min", level: "danger" },
  { time: "8 min ago", text: "Follow-up missed on EMI-10417 — 45 min overdue", level: "danger" },
  { time: "22 min ago", text: "Details not sent on EMI-10418 — 30 min reminder triggered", level: "warning" },
  { time: "1 hr ago", text: "Lead EMI-10410 stale in NEGOTIATING > 24 hrs", level: "warning" },
  { time: "1 hr ago", text: "Employee Neha Kapoor inactive for 45 min", level: "info" },
  { time: "2 hr ago", text: "Lead EMI-10414 marked LOST — Chose another operator", level: "danger" },
];

const empReminders = [
  { time: "now", text: "Follow-up due: EMI-10416 (Negotiating, +24h)" },
  { time: "5 min ago", text: "Retry call: EMI-10420 (+2h)" },
  { time: "12 min ago", text: "Send details: EMI-10419 (CONNECTED → 30 min timer)" },
  { time: "30 min ago", text: "Overdue: EMI-10417 follow-up missed" },
];

const Notifications = () => {
  return (
    <AppShell title="Notifications" subtitle="Delivered via CRM dashboard and WhatsApp alerts.">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card-surface">
          <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <div className="text-[13px] font-semibold">Admin Alerts</div>
            <span className="ml-auto text-[11px] text-muted-foreground">Lead untouched · Details not sent · Follow-up missed · Stale · Employee inactive · Lead lost</span>
          </div>
          <ul className="divide-y divide-border/60">
            {adminAlerts.map((a, i) => (
              <li key={i} className="px-4 py-3 flex items-start gap-3 hover:bg-muted/30">
                <span className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${
                  a.level === "danger" ? "bg-destructive animate-pulse-dot" :
                  a.level === "warning" ? "bg-warning" : "bg-info"
                }`} />
                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px]">{a.text}</div>
                  <div className="text-[11px] text-muted-foreground num">{a.time}</div>
                </div>
                <button className="text-[11.5px] text-muted-foreground hover:text-foreground">Resolve</button>
              </li>
            ))}
          </ul>
        </div>

        <div className="card-surface">
          <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2">
            <Bell className="h-4 w-4 text-accent" />
            <div className="text-[13px] font-semibold">Employee Reminders</div>
            <span className="ml-auto text-[11px] text-muted-foreground">Follow-up · Retry · Overdue</span>
          </div>
          <ul className="divide-y divide-border/60">
            {empReminders.map((r, i) => (
              <li key={i} className="px-4 py-3 flex items-start gap-3 hover:bg-muted/30">
                <MessageSquare className="h-3.5 w-3.5 text-muted-foreground mt-1" />
                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px]">{r.text}</div>
                  <div className="text-[11px] text-muted-foreground num">{r.time}</div>
                </div>
                <button className="text-[11.5px] text-accent font-medium hover:underline">Open Lead</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppShell>
  );
};

export default Notifications;
