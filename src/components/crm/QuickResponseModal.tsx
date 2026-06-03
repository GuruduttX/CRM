import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLeads } from "@/lib/lead-context";
import { useRole } from "@/lib/role-context";
import { MessageTemplate, Lead, StoredFile } from "@/lib/crm-data";
import { Search, MessageSquare, Send, Mail, ChevronRight, X, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead: Lead;
}

export function QuickResponseModal({ open, onOpenChange, lead }: Props) {
  const { user, role } = useRole();
  const { messageTemplates, updateMessageTemplate, updateLeadInfo, updateLeadStatus, storedFiles, sendMessage } = useLeads();
  const [search, setSearch] = useState("");
  const [channel, setChannel] = useState<"WhatsApp" | "SMS" | "Email">("WhatsApp");
  const [tab, setTab] = useState("messages");

  const cleanSourceName = (source: string) => {
    return source.replace(" CRM", "").replace("CRM", "").trim();
  };

  const filteredMessages = messageTemplates.filter(t => 
    (t.title || "").toLowerCase().includes(search.toLowerCase()) || 
    (t.content || "").toLowerCase().includes(search.toLowerCase()) ||
    t.tags?.some(tag => (tag || "").toLowerCase().includes(search.toLowerCase()))
  );

  const filteredFiles = storedFiles.filter(f => 
    (f.name || "").toLowerCase().includes(search.toLowerCase()) || 
    f.tags?.some(tag => (tag || "").toLowerCase().includes(search.toLowerCase()))
  );

  const handleSend = (template: MessageTemplate) => {
    let message = (template.content || "")
      .replace(/@(clientName|name)/gi, lead.name)
      .replace(/@source/gi, cleanSourceName(lead.source));
    
    // If template has a file, append the link to the message
    if (template.fileUrl) {
      message += `\n\nItinerary: ${template.fileUrl}`;
    }

    sendToChannel(message, `Package details sent via ${channel.toUpperCase()}`);
    
    // Update template usage
    updateMessageTemplate(template.id, { 
      usageCount: (template.usageCount || 0) + 1,
      lastUsed: "Just now"
    });
  };

  const handleSendFile = (file: StoredFile) => {
    const message = `Hi ${lead.name}, please find the itinerary for your ${cleanSourceName(lead.source)} trip here: ${file.url}`;
    sendToChannel(message, `Itinerary sent via ${channel.toUpperCase()}`);
  };

  const sendToChannel = (message: string, label: string) => {
    const phone = lead.phone.replace(/[^0-9+]/g, "");

    // Update status to DETAILS SENT as requested
    updateLeadStatus(lead.id, "DETAILS SENT", label, undefined, user?.name || role);

    // Store the actual message text in MongoDB nicely
    sendMessage(user?.name || role, lead.name, message);

    if (channel === "WhatsApp") {
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank");
    } else if (channel === "SMS") {
      window.open(`sms:${phone}?body=${encodeURIComponent(message)}`, "_self");
    } else if (channel === "Email") {
      window.open(`mailto:${lead.email || ""}?subject=Travel Details&body=${encodeURIComponent(message)}`, "_self");
    }

    toast.success(`${channel} message initiated`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[950px] p-0 gap-0 overflow-hidden border-none shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] rounded-2xl bg-white/95 backdrop-blur-xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Send Quick Response to {lead.name}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col md:flex-row h-[600px]">
          {/* Left Panel: Context & Channels */}
          <div className="w-full md:w-[320px] bg-slate-50/80 p-8 border-r border-border/40 flex flex-col relative overflow-hidden">
            {/* Premium decorative gradient */}
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
            <div className="text-[12px] text-muted-foreground font-medium mb-1">Send Quick Response to</div>
            <h2 className="text-[22px] font-bold tracking-tight text-primary leading-tight mb-0.5">{lead.name}</h2>
            <div className="text-[13px] text-muted-foreground mb-4">({lead.id})</div>
            
            <div className="bg-white/60 rounded-xl p-4 mb-8 border border-border/50 shadow-sm">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-1.5 opacity-70">Lead Context</div>
              <div className="space-y-1">
                <div className="text-[13px] font-semibold text-slate-700 flex items-center justify-between">
                  <span>Source</span>
                  <span className="text-accent">{cleanSourceName(lead.source)}</span>
                </div>
                {lead.destination && (
                  <div className="text-[13px] font-semibold text-slate-700 flex items-center justify-between">
                    <span>Destination</span>
                    <span className="text-slate-900">{lead.destination}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4 flex-1">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Sending via:</div>
              
              <button 
                onClick={() => setChannel("WhatsApp")}
                className={cn(
                  "w-full flex items-center justify-between p-3 rounded-xl border transition-all text-left group",
                  channel === "WhatsApp" ? "bg-white border-primary shadow-md" : "bg-white/20 border-transparent hover:bg-white/40"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn("h-9 w-9 rounded-full flex items-center justify-center transition-colors", channel === "WhatsApp" ? "bg-primary text-white" : "bg-muted text-muted-foreground group-hover:bg-muted/80")}>
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-[13px] font-bold text-slate-700">WhatsApp</div>
                    <div className="text-[11px] text-muted-foreground opacity-70">{lead.phone}</div>
                  </div>
                </div>
                {channel === "WhatsApp" && <div className="h-2 w-2 rounded-full bg-primary" />}
              </button>

              <button 
                onClick={() => setChannel("SMS")}
                className={cn(
                  "w-full flex items-center justify-between p-3 rounded-xl border transition-all text-left group",
                  channel === "SMS" ? "bg-white border-primary shadow-md" : "bg-white/20 border-transparent hover:bg-white/40"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn("h-9 w-9 rounded-full flex items-center justify-center transition-colors", channel === "SMS" ? "bg-primary text-white" : "bg-muted text-muted-foreground group-hover:bg-muted/80")}>
                    <Send className="h-4 w-4" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-[13px] font-bold text-slate-700">SMS</div>
                    <div className="text-[11px] text-muted-foreground opacity-70">{lead.phone}</div>
                  </div>
                </div>
                {channel === "SMS" && <div className="h-2 w-2 rounded-full bg-primary" />}
              </button>

              <button 
                onClick={() => setChannel("Email")}
                className={cn(
                  "w-full flex items-center justify-between p-3 rounded-xl border transition-all text-left group",
                  channel === "Email" ? "bg-white border-primary shadow-md" : "bg-white/20 border-transparent hover:bg-white/40"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn("h-9 w-9 rounded-full flex items-center justify-center transition-colors", channel === "Email" ? "bg-primary text-white" : "bg-muted text-muted-foreground group-hover:bg-muted/80")}>
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-[13px] font-bold text-slate-700">Email</div>
                    <div className="text-[11px] text-muted-foreground opacity-70 truncate max-w-[120px]">{lead.email || "No email"}</div>
                  </div>
                </div>
                {channel === "Email" && <div className="h-2 w-2 rounded-full bg-primary" />}
              </button>
            </div>
          </div>

          {/* Right Panel: Template Selection */}
          <div className="flex-1 flex flex-col bg-white relative pt-6">
            <div className="px-8 pb-4">
              <Tabs value={tab} onValueChange={setTab} className="mb-6">
                <TabsList className="bg-slate-100/80 h-10 p-1 w-fit rounded-lg">
                  <TabsTrigger value="messages" className="text-[13px] font-semibold px-5 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all">Messages</TabsTrigger>
                  <TabsTrigger value="files" className="text-[13px] font-semibold px-5 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all">Itineraries</TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="relative mb-5 group">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  placeholder={tab === "messages" ? "Search by title, content or tags..." : "Search by filename or tags..."} 
                  className="pl-10 h-11 bg-slate-50/50 border-slate-200 focus:bg-white focus:border-primary/30 transition-all rounded-xl text-[14px] shadow-sm"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-muted-foreground font-semibold px-1 mb-2">
                <span>{tab === "messages" ? "Template Name" : "Itinerary Filename"}</span>
                <span>Sort by: Recently Used</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-3 scrollbar-thin scrollbar-thumb-slate-200 hover:scrollbar-thumb-slate-300">
              {tab === "messages" ? (
                filteredMessages.map((t, index) => (
                  <div 
                    key={t.id || index} 
                    className="group p-5 rounded-2xl border border-slate-200/60 bg-white hover:border-primary/30 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    onClick={() => handleSend(t)}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <div className="text-[15px] font-bold text-slate-800 group-hover:text-primary transition-colors truncate tracking-tight">{t.title}</div>
                        <div className="flex gap-1.5 shrink-0">
                          {t.tags?.slice(0, 2).map(tag => (
                            <span key={tag} className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-[13px] text-slate-500 leading-relaxed line-clamp-2 pr-4">
                        {(t.content || "")
                          .replace(/@(clientName|name)/gi, lead.name)
                          .replace(/@source/gi, cleanSourceName(lead.source))
                        }
                      </div>
                      <div className="text-[11px] text-slate-400 mt-3 flex items-center gap-3 font-medium">
                        {t.fileUrl && <span className="flex items-center gap-1.5 text-accent font-bold bg-accent/5 px-2 py-1 rounded-md"><FileText className="h-3.5 w-3.5" /> PDF Attached</span>}
                        <span className="flex items-center gap-1.5"><Search className="h-3.5 w-3.5 opacity-50" /> {t.lastUsed ? `Last sent ${t.lastUsed}` : "Not shared yet"}</span>
                      </div>
                    </div>
                    <Button size="sm" className="shrink-0 bg-slate-50 text-slate-600 hover:bg-primary hover:text-white group-hover:bg-primary group-hover:text-white gap-2 h-9 px-4 rounded-xl border border-slate-200 group-hover:border-primary shadow-sm transition-all duration-300 font-bold text-[12px] uppercase tracking-wider">
                      Select <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              ) : (
                filteredFiles.map((f, index) => (
                  <div 
                    key={f.id || index} 
                    className="group p-4 rounded-2xl border border-slate-200/60 bg-white hover:border-accent/30 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex items-center justify-between gap-4"
                    onClick={() => handleSendFile(f)}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-accent/5 flex items-center justify-center text-accent shrink-0 shadow-inner border border-accent/10">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="text-[14.5px] font-bold text-slate-800 group-hover:text-accent transition-colors truncate tracking-tight">{f.name}</div>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {f.tags.map(tag => (
                              <span key={tag} className="px-2 py-0.5 rounded-full bg-slate-100 text-[9px] font-bold uppercase text-slate-500 tracking-wider">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    <Button size="sm" className="shrink-0 bg-slate-50 text-slate-600 hover:bg-accent hover:text-white group-hover:bg-accent group-hover:text-white gap-2 h-9 px-4 rounded-xl border border-slate-200 group-hover:border-accent shadow-sm transition-all duration-300 font-bold text-[12px] uppercase tracking-wider">
                      Share <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
              {(tab === "messages" ? filteredMessages : filteredFiles).length === 0 && (
                <div className="h-full flex flex-col items-center justify-center py-10 opacity-60">
                  <Search className="h-10 w-10 mb-2" />
                  <p className="text-[14px]">No matching {tab === "messages" ? "templates" : "files"}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

