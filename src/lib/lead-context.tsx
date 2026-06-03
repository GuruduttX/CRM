import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Lead, LeadStatus, STATUS_ORDER, MessageTemplate, initialMessageTemplates, LeadSource, StoredFile, initialStoredFiles, EmployeeStatus, Quote } from "./crm-data";
import { useRole } from "./role-context";
import { toast } from "sonner";

interface LeadContextType {
  leads: Lead[];
  totalLeads: number;
  notifications: Array<{ 
    id: string; 
    time: string; 
    text: string; 
    level: 'info' | 'warning' | 'danger'; 
    type: 'admin' | 'emp'; 
    leadId?: string;
    targetUser?: string;
  }>;
  fetchLeads: (page?: number, limit?: number, search?: string) => Promise<void>;
  addLead: (leadData: { name: string; phone: string; source: LeadSource; email?: string }, assignee?: string) => Promise<void>;
  assignLead: (leadId: string, employeeName: string, assignerName: string) => Promise<void>;
  updateLeadStatus: (leadId: string, status: LeadStatus, note?: string, reason?: string, by?: string) => Promise<void>;
  updateLeadInfo: (leadId: string, info: Partial<Lead>, by?: string) => Promise<void>;
  empStatuses: Record<string, EmployeeStatus>;
  updateEmployeeStatus: (empName: string, status: EmployeeStatus) => void;
  getLead: (id: string) => Lead | undefined;
  messages: { id: string; from: string; to: string; text: string; time: string }[];
  sendMessage: (from: string, to: string, text: string) => void;
  messageTemplates: MessageTemplate[];
  storedFiles: StoredFile[];
  addMessageTemplate: (template: Omit<MessageTemplate, "id" | "usageCount">) => void;
  updateMessageTemplate: (id: string, template: Partial<MessageTemplate>) => void;
  deleteMessageTemplate: (id: string) => void;
  addStoredFile: (file: Omit<StoredFile, "id" | "uploadedAt">) => void;
  deleteStoredFile: (id: string) => void;
  clearAllNotifications: () => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  removeNotificationByLead: (leadId: string, textKeyword?: string) => Promise<void>;
  addQuote: (leadId: string, quote: Quote) => Promise<void>;
  updateQuote: (leadId: string, quoteId: string, quote: Partial<Quote>) => Promise<void>;
  deleteQuote: (leadId: string, quoteId: string) => Promise<void>;
}

const LeadContext = createContext<LeadContextType | null>(null);

export function LeadProvider({ children }: { children: ReactNode }) {
  const { role, user, users } = useRole();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [totalLeads, setTotalLeads] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [empStatuses, setEmpStatuses] = useState<Record<string, EmployeeStatus>>({});
  const [storedFiles, setStoredFiles] = useState<StoredFile[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [messageTemplates, setMessageTemplates] = useState<MessageTemplate[]>(initialMessageTemplates);

  const fetchLeads = async (page = 1, limit = 50, search = "") => {
    try {
      const res = await fetch(`/api/leads?page=${page}&limit=${limit}&search=${search}&role=${encodeURIComponent(role)}&employee=${encodeURIComponent(user?.name || '')}`);
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads.map((l: any) => {
          // Format the created_at date nicely
          let formattedDate = "";
          if (l.created_at) {
            const date = new Date(l.created_at);
            formattedDate = date.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
          }
          return { ...l, id: l.lead_id, createdAt: formattedDate };
        }));
        setTotalLeads(data.total);
      }
    } catch (e) {
      console.error("Fetch leads failed", e);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`/api/notifications`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.data.map((n:any) => ({...n, id: n.notification_id})));
      }
    } catch (e) {}
  };

  const fetchAssets = async () => {
    try {
      const [tplRes, fileRes] = await Promise.all([
        fetch(`/api/crm/assets?type=MessageTemplate&userId=${encodeURIComponent(user?.meId || '')}`),
        fetch(`/api/crm/assets?type=StoredFile&userId=${encodeURIComponent(user?.meId || '')}`)
      ]);
      if (tplRes.ok) {
        const tplData = await tplRes.json();
        if (tplData.data.length > 0) setMessageTemplates(tplData.data.map((a:any) => a.data));
      }
      if (fileRes.ok) {
        const fileData = await fileRes.json();
        if (fileData.data.length > 0) setStoredFiles(fileData.data.map((a:any) => a.data));
      }
    } catch (e) {}
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.data.map((m: any) => ({ ...m, id: m.message_id })));
      }
    } catch (e) {}
  };

  useEffect(() => {
    fetchLeads();
    fetchNotifications();
    fetchAssets();
    fetchMessages();
  }, [role, user?.name]);

  // LAW 3 & SECTION 7: Automation Rules & Escalations (Polled locally for now, syncing alerts to DB)
  useEffect(() => {
    const timer = setInterval(() => {
      setLeads(prev => prev.map(l => {
        if (l.status === "CONFIRMED" || l.status === "LOST") return l;
        const newSla = l.slaMinutesLeft - 1;
        let newAtRisk = l.atRisk;
        if (l.status !== "NEW" && l.atRisk === "Untouched > 10 min") newAtRisk = undefined;

        const alreadyNotified = (keyword: string) => notifications.some(n => n.leadId === l.id && n.text.includes(keyword));

        if (l.assignee !== "Unassigned" && l.status === "NEW" && newSla <= 5 && newSla > 0 && !alreadyNotified("< 5 mins left")) {
          addNotification(`Pending: Call ${l.name} (${l.id}) - < 5 mins left!`, 'warning', 'emp', l.id, l.assignee);
        }
        if (l.status === "ATTEMPTED" && newSla <= 15 && newSla > 0 && l.assignee !== "Unassigned" && !alreadyNotified("in 15 mins")) {
          addNotification(`Reminder: Retry calling ${l.name} (${l.id}) in 15 mins.`, 'warning', 'emp', l.id, l.assignee);
        }
        if (l.status === "ATTEMPTED" && newSla <= 0 && l.assignee !== "Unassigned" && !alreadyNotified("Second attempt")) {
          addNotification(`Overdue: Second attempt to call ${l.name} is due now!`, 'danger', 'emp', l.id, l.assignee);
        }
        if (l.status === "CONNECTED" && newSla <= 110 && newSla > 0 && l.assignee !== "Unassigned" && !alreadyNotified("Send package details")) {
          addNotification(`Action: Send package details to ${l.name} (${l.id})`, 'info', 'emp', l.id, l.assignee);
        }
        if (l.assignee !== "Unassigned" && l.status === "DETAILS SENT" && newSla <= 0 && !alreadyNotified("1 hr since details")) {
          addNotification(`Overdue: It's been 1 hr since details sent to ${l.name}. Follow up now!`, 'warning', 'emp', l.id, l.assignee);
          addNotification(`SLA Update: ${l.assignee} follow-up overdue for ${l.id}.`, 'info', 'admin', l.id);
        }
        if (l.assignee !== "Unassigned" && newSla <= -1 && l.status === "NEW" && !alreadyNotified("SLA BREACH")) {
          addNotification(`SLA BREACH: ${l.assignee} failed to connect with ${l.id}!`, 'danger', 'admin', l.id);
        }

        return { ...l, slaMinutesLeft: newSla, atRisk: newAtRisk };
      }));
    }, 60000); 
    return () => clearInterval(timer);
  }, [notifications]);

  const clearAllNotifications = async () => {
    setNotifications([]);
    await fetch('/api/notifications', { method: 'PUT' });
  };

  const markNotificationAsRead = async (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    await fetch(`/api/notifications?id=${id}`, { method: 'PUT' });
  };

  const removeNotificationByLead = async (leadId: string, textKeyword?: string) => {
    setNotifications(prev => prev.filter(n => {
      if (n.leadId !== leadId) return true;
      if (textKeyword && !n.text.includes(textKeyword)) return true;
      return false;
    }));
    await fetch(`/api/notifications?leadId=${leadId}`, { method: 'PUT' }); // Dismisses all for lead
  };

  const addNotification = async (text: string, level: 'info' | 'warning' | 'danger', type: 'admin' | 'emp', leadId?: string, targetUser?: string) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, level, type, leadId, targetUser })
      });
      if (res.ok) fetchNotifications();
    } catch (e) {}
  };

  // useRole was moved to the top of LeadProvider

  const findOptimalExecutive = () => {
    const available = users.filter(u => u.role === "Sales Executive" && (empStatuses[u.name] || "Available") === "Available");
    if (available.length === 0) return null;
    const executiveWorkloads = available.map(e => ({
      name: e.name,
      count: leads.filter(l => l.assignee === e.name && !["CONFIRMED", "LOST"].includes(l.status)).length
    }));
    const optimal = executiveWorkloads.reduce((prev, curr) => curr.count < prev.count ? curr : prev);
    if (optimal.count >= 5) return null;
    return users.find(u => u.name === optimal.name) || null;
  };

  const addLead = async (leadData: { name: string; phone: string; source: LeadSource; email?: string }, assignee?: string) => {
    let finalAssignee = assignee || "Unassigned";
    if (role === "Sales Executive" && user) {
      finalAssignee = user.name;
    } else if (!assignee) {
      const optimal = findOptimalExecutive();
      if (optimal) finalAssignee = optimal.name;
    }

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...leadData, assignee: finalAssignee })
      });
      if (res.ok) {
        fetchLeads();
        toast.success(`Lead Created successfully`);
      }
    } catch (e) {
      toast.error("Failed to save lead to database");
    }
  };

  const updateEmployeeStatus = (empName: string, status: EmployeeStatus) => {
    setEmpStatuses(prev => ({ ...prev, [empName]: status }));
  };

  const assignLead = async (leadId: string, employeeName: string, assignerName: string) => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead) return;

    const timeline = [...lead.timeline, { 
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
      label: `Assigned to ${employeeName}`, 
      by: assignerName,
      isMilestone: true 
    }];

    try {
      await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignee: employeeName, assignedBy: assignerName, slaMinutesLeft: 10, timeline })
      });
      fetchLeads();
      addNotification(`New Lead Assigned: ${leadId}`, 'info', 'emp', leadId, employeeName);
      toast.success(`Lead Assigned to ${employeeName}`);
    } catch (e) {}
  };

  const updateLeadStatus = async (leadId: string, status: LeadStatus, note?: string, reason?: string, by?: string) => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead || lead.status === "CONFIRMED" || lead.status === "LOST") return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    let attempts = lead.attempts;
    let sla = lead.slaMinutesLeft;
    let finalStatus = status;

    if (status === "ATTEMPTED") {
      attempts += 1; sla = 120;
      if (attempts >= 3) { finalStatus = "LOST"; note = "COLD / UNRESPONSIVE (3 Attempts)"; sla = 0; }
    } else if (status === "CONNECTED") sla = 120; 
    else if (status === "DETAILS SENT") sla = 60; 
    else if (status === "NEGOTIATING") sla = 1440; 
    else if (status === "FOLLOW UP") sla = 720; 
    else if (status === "CONFIRMED" || status === "LOST") sla = 0;

    const isMilestone = ["CONNECTED", "NEGOTIATING", "CONFIRMED", "LOST", "DETAILS SENT"].includes(finalStatus);
    const timeline = [...lead.timeline, { time: now, label: note || `Status: ${finalStatus}`, by: by || "Employee", isMilestone }];

    try {
      await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: finalStatus, attempts, slaMinutesLeft: sla, atRisk: undefined, timeline })
      });
      fetchLeads();

      if (finalStatus === "ATTEMPTED" || finalStatus === "CONNECTED") removeNotificationByLead(leadId, "Call");
      if (finalStatus === "DETAILS SENT") { removeNotificationByLead(leadId, "Send package"); removeNotificationByLead(leadId, "Call"); }
      if (finalStatus === "FOLLOW UP" || finalStatus === "CONFIRMED") removeNotificationByLead(leadId, "Follow up");
      if (finalStatus === "LOST") { addNotification(`LOST Lead: ${leadId} (${reason || "Unresponsive"})`, 'danger', 'admin', leadId); removeNotificationByLead(leadId); }
      if (finalStatus === "NEGOTIATING") addNotification(`High Value: Lead ${leadId} is now NEGOTIATING!`, 'warning', 'admin', leadId);
    } catch (e) {}
  };

  const updateLeadInfo = async (leadId: string, info: Partial<Lead>, by?: string) => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead) return;
    const timeline = [...lead.timeline, { time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), label: "Info Updated", by: by || "Employee" }];
    
    try {
      await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...info, timeline })
      });
      fetchLeads();
      toast.success("Lead Updated");
    } catch (e) {}
  };

  const sendMessage = async (from: string, to: string, text: string) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msg = { id: Math.random().toString(36).substr(2, 9), from, to, text, time };
    setMessages(prev => [msg, ...prev]);
    
    try {
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to, text, time })
      });
      toast.success("Message Sent");
    } catch (e) {
      toast.error("Failed to send message to database");
    }
  };

  const addMessageTemplate = async (template: Omit<MessageTemplate, "id" | "usageCount">) => {
    const newTemplate = { ...template, id: Math.random().toString(36).substr(2, 9), usageCount: 0, tags: template.tags || [], ownerId: user?.meId };
    await fetch('/api/crm/assets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ assetType: 'MessageTemplate', data: newTemplate }) });
    fetchAssets(user?.meId);
    toast.success("Template Added");
  };

  const updateMessageTemplate = async (id: string, updates: Partial<MessageTemplate>) => {
    const existing = messageTemplates.find(t => t.id === id);
    if (!existing) return;
    const updated = { ...existing, ...updates, ownerId: existing.ownerId || user?.meId };
    await fetch('/api/crm/assets', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ assetType: 'MessageTemplate', asset_id: id, data: updated }) });
    fetchAssets(user?.meId);
  };

  const deleteMessageTemplate = async (id: string) => {
    await fetch(`/api/crm/assets?type=MessageTemplate&id=${id}`, { method: 'DELETE' });
    fetchAssets(user?.meId);
  };

  const addStoredFile = async (file: Omit<StoredFile, "id" | "uploadedAt">) => {
    const newFile = { ...file, id: Math.random().toString(36).substr(2, 9), uploadedAt: "Just now", tags: file.tags || [], ownerId: user?.meId };
    await fetch('/api/crm/assets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ assetType: 'StoredFile', data: newFile }) });
    fetchAssets(user?.meId);
    toast.success("File Added");
  };

  const deleteStoredFile = async (id: string) => {
    await fetch(`/api/crm/assets?type=StoredFile&id=${id}`, { method: 'DELETE' });
    fetchAssets(user?.meId);
  };

  const getLead = (id: string) => leads.find(l => l.id === id);

  const addQuote = async (leadId: string, quote: Quote) => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead) return;
    const quotes = [quote, ...(lead.quotes || [])];
    
    // Optimistic UI
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, quotes } : l));
    
    await fetch(`/api/leads/${leadId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quotes }) });
    toast.success("Quote generated successfully");
  };

  const updateQuote = async (leadId: string, quoteId: string, updatedQuote: Partial<Quote>) => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead) return;
    const quotes = (lead.quotes || []).map(q => q.id === quoteId ? { ...q, ...updatedQuote } : q);
    
    // Optimistic UI
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, quotes } : l));
    
    await fetch(`/api/leads/${leadId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quotes }) });
    toast.success("Quote updated");
  };

  const deleteQuote = async (leadId: string, quoteId: string) => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead) return;
    const quotes = (lead.quotes || []).filter(q => q.id !== quoteId);
    
    // Optimistic UI
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, quotes } : l));
    
    await fetch(`/api/leads/${leadId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quotes }) });
    toast.success("Quote deleted");
  };

  return (
    <LeadContext.Provider value={{ 
      leads, totalLeads, notifications, messages, messageTemplates, storedFiles, fetchLeads,
      empStatuses,
      addLead, assignLead, updateLeadStatus, updateLeadInfo, updateEmployeeStatus, getLead, sendMessage,
      addMessageTemplate, updateMessageTemplate, deleteMessageTemplate,
      addStoredFile, deleteStoredFile,
      clearAllNotifications, markNotificationAsRead, removeNotificationByLead,
      addQuote, updateQuote, deleteQuote
    }}>
      {children}
    </LeadContext.Provider>
  );
}

export function useLeads() {
  const ctx = useContext(LeadContext);
  if (!ctx) throw new Error("useLeads must be used within LeadProvider");
  return ctx;
}
