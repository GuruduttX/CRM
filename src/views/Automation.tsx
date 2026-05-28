import { AppShell } from "@/components/crm/AppShell";
import { followUpRules, objectionScripts } from "@/lib/crm-data";
import { Clock, AlertTriangle } from "lucide-react";

const automationRules = [
  { name: "New Lead Rule", trigger: "No action within 10 minutes of lead creation", action: "Admin alert · Escalation · Lead marked overdue", tone: "danger" as const },
  { name: "Call Not Picked Rule", trigger: "Employee taps Call Not Picked", action: "Log time · Schedule retry +2h · Send reminders · Escalate ignored retries", tone: "warning" as const },
  { name: "Connected But Details Not Sent", trigger: "Details not sent within 30 min of CONNECTED", action: "Reminder sent · Admin alert at 45 min if still ignored", tone: "warning" as const },
  { name: "Details Sent Follow-Up Rule", trigger: "After Details Sent", action: "Follow-up reminder in 30–60 min · Admin alert if no follow-up within 90 min", tone: "info" as const },
  { name: "Cold Lead Rule", trigger: "3 missed call attempts", action: "Lead tagged COLD / UNRESPONSIVE · Auto WhatsApp message sent", tone: "default" as const },
];

const Automation = () => {
  return (
    <AppShell title="Automation" subtitle="Follow-Up Automation · SLA Rules · Objection Scripts — employees never calculate timings manually.">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 card-surface">
          <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            <div className="text-[13px] font-semibold">Automation Rules</div>
          </div>
          <ul className="divide-y divide-border/60">
            {automationRules.map((r) => (
              <li key={r.name} className="px-4 py-3.5">
                <div className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full ${
                    r.tone === "danger" ? "bg-destructive" :
                    r.tone === "warning" ? "bg-warning" :
                    r.tone === "info" ? "bg-info" : "bg-muted-foreground"
                  }`} />
                  <div className="text-[13px] font-medium">{r.name}</div>
                </div>
                <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 pl-3.5">
                  <div className="text-[12px]"><span className="text-muted-foreground">Trigger · </span>{r.trigger}</div>
                  <div className="text-[12px]"><span className="text-muted-foreground">Action · </span>{r.action}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card-surface">
          <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <div className="text-[13px] font-semibold">Follow-Up Schedule</div>
          </div>
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left font-medium px-4 py-2">Situation</th>
                <th className="text-right font-medium px-4 py-2">Next Follow-Up</th>
              </tr>
            </thead>
            <tbody>
              {followUpRules.map((r) => (
                <tr key={r.situation} className="border-t border-border/60">
                  <td className="px-4 py-2.5">{r.situation}</td>
                  <td className="px-4 py-2.5 text-right num text-accent font-medium">{r.next}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-5 card-surface">
        <div className="px-4 py-3 border-b border-border/70">
          <div className="text-[13px] font-semibold">Objection Handling — Ready Response Scripts</div>
          <div className="text-[11.5px] text-muted-foreground">Selected automatically when an employee logs an objection.</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border/60">
          {Object.entries(objectionScripts).map(([k, v]) => (
            <div key={k} className="bg-card p-4">
              <div className="text-[11px] uppercase tracking-wider text-accent font-semibold">{k}</div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/90">{v}</p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
};

export default Automation;
