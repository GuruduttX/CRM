import { useParams, Link } from "react-router-dom";
import { AppShell } from "@/components/crm/AppShell";
import { leads, objectionScripts } from "@/lib/crm-data";
import { StatusPill } from "@/components/crm/StatusPill";
import { SlaTimer } from "@/components/crm/SlaTimer";
import { Avatar } from "@/components/crm/Avatar";
import { Phone, MessageSquare, Mail, FileText, ArrowLeft, AlertTriangle } from "lucide-react";

const LeadCard = () => {
  const { id } = useParams();
  const lead = leads.find((l) => l.id === id) ?? leads[0];
  const empInitials = lead.assignee.split(" ").map((s) => s[0]).slice(0, 2).join("");

  return (
    <AppShell title={lead.name} subtitle={`${lead.id} · ${lead.source}`}>
      <Link to="/leads" className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground mb-3">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Leads
      </Link>

      {/* Header card */}
      <div className="card-surface p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-[20px] font-semibold tracking-tight">{lead.name}</h2>
              <StatusPill status={lead.status} />
              <SlaTimer minutesLeft={lead.slaMinutesLeft} />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground num">
              <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {lead.phone}</span>
              {lead.email && <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {lead.email}</span>}
              <span>Created {lead.createdAt}</span>
              <span>Attempts: {lead.attempts}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-card px-3 py-2 text-[12.5px] hover:bg-secondary">
              <Phone className="h-3.5 w-3.5" /> Call
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-card px-3 py-2 text-[12.5px] hover:bg-secondary">
              Call Not Picked
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-card px-3 py-2 text-[12.5px] hover:bg-secondary">
              <MessageSquare className="h-3.5 w-3.5" /> WhatsApp
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-card px-3 py-2 text-[12.5px] hover:bg-secondary">
              <FileText className="h-3.5 w-3.5" /> Send Details
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-[12.5px] font-medium text-primary-foreground hover:opacity-90">
              Update Status
            </button>
          </div>
        </div>

        {lead.atRisk && (
          <div className="mt-4 flex items-center gap-2 rounded-md border border-destructive/25 bg-destructive/5 px-3 py-2 text-[12.5px] text-destructive">
            <AlertTriangle className="h-4 w-4" />
            <span><b>At Risk:</b> {lead.atRisk}. Admin has been notified.</span>
          </div>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Trip Information + Objection Scripts */}
        <div className="lg:col-span-2 space-y-5">
          <Section title="Basic Information">
            <Grid items={[
              ["Lead ID", lead.id],
              ["Name", lead.name],
              ["Phone", lead.phone],
              ["Email", lead.email ?? "—"],
              ["Source", lead.source],
              ["Assigned Employee", lead.assignee],
              ["Status", lead.status],
              ["Created Time", lead.createdAt],
            ]} />
          </Section>

          <Section title="Trip Information" hint="Filled after customer interaction">
            <Grid items={[
              ["Destination", lead.destination ?? "—"],
              ["Travel Dates", lead.travelDates ?? "—"],
              ["Budget", lead.budget ?? "—"],
              ["Travellers Count", lead.travellers?.toString() ?? "—"],
              ["Vehicle Preference", lead.vehicle ?? "—"],
              ["Hotel Preference", lead.hotel ?? "—"],
              ["Special Requests", lead.specialRequests ?? "—"],
              ["Next Follow-Up", lead.nextFollowUp ?? "—"],
            ]} />
          </Section>

          {lead.objection && (
            <Section title="Objection Handling" hint={`Logged: ${lead.objection}`}>
              <div className="rounded-md border border-accent/25 bg-accent-soft p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-accent font-semibold mb-1">Ready Response Script</div>
                <p className="text-[13px] leading-relaxed text-foreground">{objectionScripts[lead.objection]}</p>
              </div>
            </Section>
          )}

          {lead.lostReason && (
            <Section title="Lost Reason">
              <div className="text-[13px] text-destructive">{lead.lostReason}</div>
            </Section>
          )}
        </div>

        {/* Right: Activity Timeline + Assignee */}
        <div className="space-y-5">
          <div className="card-surface p-4">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-3">Assigned Employee</div>
            <div className="flex items-center gap-3">
              <Avatar initials={empInitials} tone="accent" className="h-10 w-10 text-[13px]" />
              <div>
                <div className="font-medium">{lead.assignee}</div>
                <div className="text-[11.5px] text-muted-foreground">Sales Executive · Available</div>
              </div>
            </div>
            <button className="mt-3 w-full rounded-md border border-border/80 bg-card py-1.5 text-[12px] hover:bg-secondary">
              Reassign Lead
            </button>
          </div>

          <Section title="Activity Timeline" hint="Immutable — every action timestamped">
            <ol className="relative pl-4">
              <span className="absolute left-1 top-1 bottom-1 w-px bg-border" />
              {lead.timeline.map((t, i) => (
                <li key={i} className="relative pb-3.5 last:pb-0">
                  <span className="absolute -left-[3px] top-1.5 h-2 w-2 rounded-full bg-accent" />
                  <div className="text-[12.5px] leading-snug">{t.label}</div>
                  <div className="text-[11px] text-muted-foreground num">
                    {t.time}{t.by ? ` · ${t.by}` : ""}
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        </div>
      </div>
    </AppShell>
  );
};

const Section = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <div className="card-surface">
    <div className="px-4 py-3 border-b border-border/70 flex items-center justify-between">
      <div className="text-[13px] font-semibold">{title}</div>
      {hint && <div className="text-[11.5px] text-muted-foreground">{hint}</div>}
    </div>
    <div className="p-4">{children}</div>
  </div>
);

const Grid = ({ items }: { items: [string, string][] }) => (
  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
    {items.map(([k, v]) => (
      <div key={k} className="flex flex-col">
        <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{k}</dt>
        <dd className="text-[13px] mt-0.5">{v}</dd>
      </div>
    ))}
  </dl>
);

export default LeadCard;
