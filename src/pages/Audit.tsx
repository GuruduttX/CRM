import { AppShell } from "@/components/crm/AppShell";
import { ShieldCheck, Lock } from "lucide-react";

const auditLog = [
  { time: "10:32:14", who: "Rahul Sharma", from: "NEW", to: "ATTEMPTED", lead: "EMI-10421", note: "Call Not Picked" },
  { time: "10:30:02", who: "Auto", from: "—", to: "NEW", lead: "EMI-10421", note: "Lead created from Ayodhya CRM" },
  { time: "10:18:55", who: "Priya Mehta", from: "ATTEMPTED", to: "CONNECTED", lead: "EMI-10419", note: "Connected — note added" },
  { time: "10:05:41", who: "Aman Gupta", from: "CONNECTED", to: "DETAILS SENT", lead: "EMI-10420", note: "WhatsApp + PDF" },
  { time: "09:58:09", who: "Vikram Singh", from: "DETAILS SENT", to: "FOLLOW UP", lead: "EMI-10418", note: "+30 min timer started" },
  { time: "09:42:00", who: "Admin", from: "Rahul", to: "Aman", lead: "EMI-10412", note: "Reassigned — overdue follow-up" },
  { time: "09:30:18", who: "Priya Mehta", from: "NEGOTIATING", to: "CONFIRMED", lead: "EMI-10415", note: "Booking confirmed" },
];

const Audit = () => {
  return (
    <AppShell title="Audit & Tracking" subtitle="Every action is immutable — no employee can delete logs, edit timestamps, or remove history.">
      <div className="card-surface p-4 mb-5 flex items-start gap-3">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-accent-soft text-accent">
          <Lock className="h-4 w-4" />
        </span>
        <div className="text-[12.5px] leading-relaxed text-muted-foreground">
          <span className="text-foreground font-medium">Immutable log.</span> System records: who performed action, previous status, new status, exact timestamp.
          Logs cannot be deleted, edited, or removed.
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="px-4 py-3 border-b border-border/70 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          <div className="text-[13px] font-semibold">Action Log</div>
        </div>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-muted-foreground">
              <th className="text-left font-medium px-4 py-2">Timestamp</th>
              <th className="text-left font-medium px-3 py-2">Lead</th>
              <th className="text-left font-medium px-3 py-2">Performed by</th>
              <th className="text-left font-medium px-3 py-2">From</th>
              <th className="text-left font-medium px-3 py-2">To</th>
              <th className="text-left font-medium px-4 py-2">Note</th>
            </tr>
          </thead>
          <tbody>
            {auditLog.map((row, i) => (
              <tr key={i} className="border-t border-border/60 hover:bg-muted/30">
                <td className="px-4 py-2.5 num text-muted-foreground">Today {row.time}</td>
                <td className="px-3 py-2.5 num">{row.lead}</td>
                <td className="px-3 py-2.5">{row.who}</td>
                <td className="px-3 py-2.5 text-muted-foreground">{row.from}</td>
                <td className="px-3 py-2.5 font-medium">{row.to}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
};

export default Audit;
