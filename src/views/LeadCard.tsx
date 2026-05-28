import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/crm/AppShell";
import { useLeads } from "@/lib/lead-context";
import { useRole } from "@/lib/role-context";
import { objectionScripts, employees, LeadStatus, Objection } from "@/lib/crm-data";
import { StatusPill } from "@/components/crm/StatusPill";
import { SlaTimer } from "@/components/crm/SlaTimer";
import { Avatar } from "@/components/crm/Avatar";
import { Phone, MessageSquare, Mail, FileText, ArrowLeft, AlertTriangle, UserPlus, Lock, Send } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { QuickResponseModal } from "@/components/crm/QuickResponseModal";

const LeadCard = () => {
  const { id } = useParams<{ id: string }>();
  const { user, role, users } = useRole();
  const { getLead, updateLeadStatus, assignLead, updateLeadInfo, updateEmployeeStatus, leads, empStatuses } = useLeads();

  const getActiveLeadsCount = (empName: string) => {
    return leads.filter(l => l.assignee === empName && !["CONFIRMED", "LOST"].includes(l.status)).length;
  };
  const lead = getLead(id || "") || { id: "N/A", name: "Not Found", status: "LOST", assignee: "Unassigned", source: "Walk-in", phone: "N/A", attempts: 0, slaMinutesLeft: 0, timeline: [] } as any;
  const empInitials = lead.assignee !== "Unassigned" ? lead.assignee.split(" ").map((s: string) => s[0]).slice(0, 2).join("") : "??";

  const handleCall = () => {
    // Call Shield: Automatically set executive to Busy
    if (user?.name) {
      updateEmployeeStatus(user.name, "Busy");
    }

    updateLeadInfo(lead.id, {
      timeline: [...lead.timeline, { 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
        label: "Outgoing Call Initiated", 
        by: user?.name || role 
      }]
    }, user?.name || role);
    toast.info("Call Initiated (Status set to Busy)");
  };

  const handleNoPick = () => {
    updateLeadStatus(lead.id, "ATTEMPTED", `Call Not Picked — Attempt ${lead.attempts + 1}.`, undefined, user?.name || role);
  };

  const handleAssign = (empName: string) => {
    assignLead(lead.id, empName, user?.name || role);
  };

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<LeadStatus | "">("");
  const [statusNote, setStatusNote] = useState("");
  const [lostReason, setLostReason] = useState("");
  const [objection, setObjection] = useState("");

  const [tripInfo, setTripInfo] = useState({
    destination: lead.destination || "",
    travelDates: lead.travelDates || "",
    budget: lead.budget || "",
    travellersCount: lead.travellersCount || "",
    vehiclePreference: lead.vehiclePreference || "",
    hotelPreference: lead.hotelPreference || "",
    specialRequests: lead.specialRequests || "",
  });

  const handleUpdateInfo = (e: React.FormEvent) => {
    e.preventDefault();
    updateLeadInfo(lead.id, tripInfo, user?.name || role);
    setShowInfoModal(false);
  };

  const handleUpdateStatus = () => {
    if (!selectedStatus) return;
    
    let note = statusNote;
    if (selectedStatus === "NEGOTIATING" && objection) {
      note = `Objection: ${objection}. ${statusNote}`;
    }

    updateLeadStatus(lead.id, selectedStatus as LeadStatus, note, lostReason, user?.name || role);
    
    // Set back to Available after finishing the update/interaction
    if (user?.name) {
      updateEmployeeStatus(user.name, "Available");
    }

    setShowStatusModal(false);
    setSelectedStatus("");
    setStatusNote("");
    setLostReason("");
    setObjection("");
  };

  const [showQuickMsg, setShowQuickMsg] = useState(false);

  const isUnassigned = lead.assignee === "Unassigned";
  const canAssign = role === "Admin / Owner" || role === "Team Leader";
  const isAssignee = lead.assignee === user?.name;
  const isClosed = lead.status === "CONFIRMED" || lead.status === "LOST";

  return (
    <AppShell title={lead.name} subtitle={`${lead.id} · ${lead.source}`}>
      <Link href="/leads" className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground mb-3">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Leads
      </Link>

      {/* Header card */}
      <div className="card-surface p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-[20px] font-semibold tracking-tight">{lead.name}</h2>
              <StatusPill status={lead.status} />
              {isClosed ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                  <Lock className="h-3 w-3" /> Lead Closed
                </span>
              ) : (
                lead.slaMinutesLeft !== 0 && <SlaTimer minutesLeft={lead.slaMinutesLeft} />
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground num">
              <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {lead.phone}</span>
              {lead.email && <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {lead.email}</span>}
              <span>Created {lead.createdAt}</span>
              <span>Attempts: {lead.attempts}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isUnassigned ? (
              canAssign && (
                <div className="flex items-center gap-2">
                  <Select onValueChange={handleAssign}>
                    <SelectTrigger className="w-[180px] h-9 text-[12.5px]">
                      <SelectValue placeholder="Assign Employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.filter(u => u.role === "Sales Executive").map(u => (
                        <SelectItem key={u.meId} value={u.name}>
                          {u.name} ({getActiveLeadsCount(u.name)}/5)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )
            ) : (
              <>
                {/* 15. Restricted Actions: Only for the assigned Sales Executive and if NOT Closed */}
                {isAssignee && !isClosed && (
                  <>
                    <button 
                      onClick={handleCall}
                      className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-2 text-[12.5px] font-medium text-white hover:opacity-90 transition shadow-sm shadow-accent/20"
                    >
                      <Phone className="h-3.5 w-3.5" /> Call Client
                    </button>

                    <button 
                      onClick={handleNoPick}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-card px-3 py-2 text-[12.5px] hover:bg-secondary transition"
                    >
                      Call Not Picked
                    </button>
                    
                    <Dialog open={showStatusModal} onOpenChange={setShowStatusModal}>
                      <DialogTrigger asChild>
                        <button className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-[12.5px] font-medium text-primary-foreground hover:opacity-90 transition">
                          Update Status
                        </button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                          <DialogTitle>Update Lead Status</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid gap-2">
                            <Label>New Status</Label>
                            <Select value={selectedStatus} onValueChange={(v: any) => setSelectedStatus(v)}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="CONNECTED">Connected (Customer answered)</SelectItem>
                                <SelectItem value="DETAILS SENT">Details Sent</SelectItem>
                                <SelectItem value="FOLLOW UP">Follow Up</SelectItem>
                                <SelectItem value="NEGOTIATING">Negotiating</SelectItem>
                                <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                                <SelectItem value="LOST">Lost</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {selectedStatus === "NEGOTIATING" && (
                            <div className="grid gap-2 p-3 bg-secondary/30 rounded-md border border-border/50">
                              <Label>Select Objection Type</Label>
                              <Select value={objection} onValueChange={setObjection}>
                                <SelectTrigger className="bg-background">
                                  <SelectValue placeholder="What is the customer's concern?" />
                                </SelectTrigger>
                                <SelectContent>
                                  {Object.entries(objectionScripts).map(([type]) => (
                                    <SelectItem key={type} value={type}>{type}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {objection && (
                                <div className="mt-2">
                                  <Label className="text-[11px] uppercase text-muted-foreground">Response Script</Label>
                                  <p className="text-[12.5px] italic text-accent font-medium leading-relaxed mt-1">
                                    "{objectionScripts[objection as Objection]}"
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          {selectedStatus === "LOST" && (
                            <div className="grid gap-2">
                              <Label>Reason for Lost</Label>
                              <Select value={lostReason} onValueChange={setLostReason}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select reason" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Price issue">Price issue</SelectItem>
                                  <SelectItem value="No response">No response</SelectItem>
                                  <SelectItem value="Chose another operator">Chose another operator</SelectItem>
                                  <SelectItem value="Trip cancelled">Trip cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          <div className="grid gap-2">
                            <Label>Internal Note</Label>
                            <textarea 
                              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              placeholder="Add details about your conversation..."
                              value={statusNote}
                              onChange={(e) => setStatusNote(e.target.value)}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button onClick={handleUpdateStatus} className="w-full">Confirm Status Update</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                    <button 
                      onClick={() => setShowQuickMsg(true)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-card px-3 py-2 text-[12.5px] hover:bg-secondary transition text-primary font-medium"
                    >
                      <FileText className="h-3.5 w-3.5" /> Send Details
                    </button>
                    <QuickResponseModal 
                      open={showQuickMsg} 
                      onOpenChange={setShowQuickMsg} 
                      lead={lead} 
                    />
                    <Link 
                      href={`/leads/${lead.id}/quote/new`}
                      className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-2 text-[12.5px] font-medium text-white hover:bg-emerald-700 transition shadow-sm"
                    >
                      <FileText className="h-3.5 w-3.5" /> Generate Quote
                    </Link>
                  </>
                )}

                {canAssign && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <button className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-card px-3 py-2 text-[12.5px] hover:bg-secondary transition">
                        Reassign Lead
                      </button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[400px]">
                      <DialogHeader>
                        <DialogTitle>Reassign Lead</DialogTitle>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <Label>Select New Employee</Label>
                        <Select onValueChange={handleAssign}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select employee" />
                          </SelectTrigger>
                          <SelectContent>
                            {users.filter(u => u.role === "Sales Executive" && u.name !== lead.assignee).map(u => (
                              <SelectItem key={u.meId} value={u.name}>
                                {u.name} ({getActiveLeadsCount(u.name)}/5)
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </>
            )}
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
              ...(role !== "Sales Executive" ? ([["Assigned Employee", lead.assignee]] as [string, string][]) : []),
              ["Status", lead.status],
              ["Created Time", lead.createdAt],
            ]} />
          </Section>

          <Section 
            title="Trip Information" 
            hint={isAssignee && !isClosed ? (
              <Dialog open={showInfoModal} onOpenChange={setShowInfoModal}>
                <DialogTrigger asChild>
                  <button className="text-[11.5px] font-medium text-accent hover:underline">Edit Info</button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <form onSubmit={handleUpdateInfo}>
                    <DialogHeader>
                      <DialogTitle>Update Trip Details</DialogTitle>
                    </DialogHeader>
                    <div className="grid grid-cols-2 gap-4 py-4">
                      <div className="grid gap-2">
                        <Label>Destination</Label>
                        <Input value={tripInfo.destination} onChange={e => setTripInfo({...tripInfo, destination: e.target.value})} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Travel Dates</Label>
                        <Input value={tripInfo.travelDates} onChange={e => setTripInfo({...tripInfo, travelDates: e.target.value})} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Budget</Label>
                        <Input value={tripInfo.budget} onChange={e => setTripInfo({...tripInfo, budget: e.target.value})} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Travellers Count</Label>
                        <Input value={tripInfo.travellersCount} onChange={e => setTripInfo({...tripInfo, travellersCount: e.target.value})} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Vehicle Preference</Label>
                        <Input value={tripInfo.vehiclePreference} onChange={e => setTripInfo({...tripInfo, vehiclePreference: e.target.value})} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Hotel Preference</Label>
                        <Input value={tripInfo.hotelPreference} onChange={e => setTripInfo({...tripInfo, hotelPreference: e.target.value})} />
                      </div>
                      <div className="grid gap-2 col-span-2">
                        <Label>Special Requests / Notes</Label>
                        <textarea 
                          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          value={tripInfo.specialRequests}
                          onChange={e => setTripInfo({...tripInfo, specialRequests: e.target.value})}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="submit" className="w-full">Save Trip Information</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            ) : "Filled after customer interaction"}
          >
            <Grid items={[
              ["Destination", lead.destination ?? "—"],
              ["Travel Dates", lead.travelDates ?? "—"],
              ["Budget", lead.budget ?? "—"],
              ["Travellers Count", lead.travellersCount ?? "—"],
              ["Vehicle Preference", lead.vehiclePreference ?? "—"],
              ["Hotel Preference", lead.hotelPreference ?? "—"],
              ["Special Requests", lead.specialRequests ?? "—"],
              ["Next Follow-Up", lead.slaMinutesLeft > 0 ? `In ${lead.slaMinutesLeft}m` : (isClosed ? "CLOSED" : "ASAP")],
            ]} />
          </Section>

          {lead.quotes && lead.quotes.length > 0 && (
            <Section title="Generated Quotes" hint={`${lead.quotes.length} Quotes`}>
              <div className="space-y-3">
                {lead.quotes.map((q: any) => (
                  <div key={q.id} className="flex items-center justify-between rounded-md border border-border/50 bg-background p-3">
                    <div>
                      <div className="text-[13px] font-semibold text-foreground">{q.id} · {q.pricing?.currency === "USD" ? "$" : "₹"}{q.pricing?.totals?.sellingPrice?.toLocaleString() ?? "0"}</div>
                      <div className="text-[11.5px] text-muted-foreground mt-0.5">Created: {q.createdAt} · {q.tripDetails?.totalNights}N/{q.tripDetails?.totalDays}D {q.tripDetails?.destination}</div>
                    </div>
                    <Link
                      href={`/leads/${lead.id}/quote/${q.id}`}
                      className="inline-flex items-center gap-1.5 rounded-md bg-accent/10 px-3 py-1.5 text-[12px] font-medium text-accent hover:bg-accent/20 transition"
                    >
                      View Quote
                    </Link>
                  </div>
                ))}
              </div>
            </Section>
          )}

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
        <div className="space-y-6">
          {/* 16. Managers only: Assigned Employee & Reassign (Removed for Employees) */}
          {role !== "Sales Executive" && (
            <div className="card-surface p-5">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold mb-4">Assigned Employee</div>
              <div className="flex items-center gap-4">
                <Avatar initials={empInitials} tone="accent" className="h-12 w-12 text-[14px]" />
                <div className="min-w-0">
                  <div className="font-semibold text-[15px] truncate">{lead.assignee}</div>
                  <div className="text-[12px] text-muted-foreground">
                    {lead.assignee === "Unassigned" ? "Waiting for action" : `Sales Executive · ${empStatuses[lead.assignee] || "Available"}`}
                  </div>
                </div>
              </div>
            </div>
          )}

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

const Section = ({ title, hint, children }: { title: string; hint?: React.ReactNode; children: React.ReactNode }) => (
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
