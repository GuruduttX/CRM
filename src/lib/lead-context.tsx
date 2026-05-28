import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Lead, LeadStatus, leads as initialLeads, STATUS_ORDER, MessageTemplate, initialMessageTemplates, LeadSource, StoredFile, initialStoredFiles, EmployeeStatus, Quote } from "./crm-data";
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
    targetUser?: string; // New field for privacy
  }>;
  fetchLeads: (page?: number, limit?: number, search?: string) => Promise<void>;
  addLead: (leadData: { name: string; phone: string; source: LeadSource; email?: string }, assignee?: string) => void;
  assignLead: (leadId: string, employeeName: string, assignerName: string) => void;
  updateLeadStatus: (leadId: string, status: LeadStatus, note?: string, reason?: string, by?: string) => void;
  updateLeadInfo: (leadId: string, info: Partial<Lead>, by?: string) => void;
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
  clearAllNotifications: () => void;
  markNotificationAsRead: (id: string) => void;
  removeNotificationByLead: (leadId: string, textKeyword?: string) => void;
  addQuote: (leadId: string, quote: Quote) => void;
  updateQuote: (leadId: string, quoteId: string, quote: Partial<Quote>) => void;
  deleteQuote: (leadId: string, quoteId: string) => void;
}

const LeadContext = createContext<LeadContextType | null>(null);

const STORAGE_KEY = "emi-crm-leads";

export function LeadProvider({ children }: { children: ReactNode }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [totalLeads, setTotalLeads] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [empStatuses, setEmpStatuses] = useState<Record<string, EmployeeStatus>>(() => {
    // START FRESH: Everyone is Available by default. No demo statuses.
    return {};
  });
  const [storedFiles, setStoredFiles] = useState<StoredFile[]>([]);
  const [messages, setMessages] = useState<{ id: string; from: string; to: string; text: string; time: string }[]>([]);
  const [messageTemplates, setMessageTemplates] = useState<MessageTemplate[]>([]);

  const fetchLeads = async (page = 1, limit = 50, search = "") => {
    try {
      const res = await fetch(`/api/leads?page=${page}&limit=${limit}&search=${search}`);
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads);
        setTotalLeads(data.total);
      }
    } catch (e) {
      console.error("Fetch leads failed", e);
    }
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    localStorage.removeItem("emi-crm-notifications");
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const removeNotificationByLead = (leadId: string, textKeyword?: string) => {
    setNotifications(prev => prev.filter(n => {
      if (n.leadId !== leadId) return true;
      if (textKeyword && !n.text.includes(textKeyword)) return true;
      return false;
    }));
  };

  useEffect(() => {
    fetchLeads();
    
    const savedMsgs = localStorage.getItem("emi-crm-messages");
    if (savedMsgs) {
      try { setMessages(JSON.parse(savedMsgs)); } catch (e) { setMessages([]); }
    }

    const savedTemplates = localStorage.getItem("emi-crm-templates");
    if (savedTemplates) {
      try { 
        const parsed = JSON.parse(savedTemplates);
        setMessageTemplates(parsed.length > 0 ? parsed : initialMessageTemplates);
      } catch (e) { 
        setMessageTemplates(initialMessageTemplates); 
      }
    } else {
      setMessageTemplates(initialMessageTemplates);
    }

    const savedFiles = localStorage.getItem("emi-crm-files");
    if (savedFiles) {
      try { 
        const parsed = JSON.parse(savedFiles);
        setStoredFiles(parsed.length > 0 ? parsed : initialStoredFiles);
      } catch (e) { 
        setStoredFiles(initialStoredFiles); 
      }
    } else {
      setStoredFiles(initialStoredFiles);
    }
  }, []);

  // LAW 3 & SECTION 7: Automation Rules & Escalations
  useEffect(() => {
    const timer = setInterval(() => {
      setLeads(prev => prev.map(l => {
        if (l.status === "CONFIRMED" || l.status === "LOST") return l;
        
        const newSla = l.slaMinutesLeft - 1;
        let newAtRisk = l.atRisk;

        // Rule: Remove risk if lead is no longer "NEW"
        if (l.status !== "NEW" && l.atRisk === "Untouched > 10 min") {
          newAtRisk = undefined;
        }

        // --- ACTION-DRIVEN NOTIFICATIONS ---
        
        // 1. Initial Call Reminder (NEW Status) - FOR EMPLOYEE ONLY
        if (l.assignee !== "Unassigned" && l.status === "NEW" && newSla === 5) {
          addNotification(`Pending: Call ${l.name} (${l.id}) - < 5 mins left!`, 'warning', 'emp', l.id, l.assignee);
        }

        // 2. Send Details Reminder (CONNECTED Status) - FOR EMPLOYEE ONLY
        if (l.status === "CONNECTED" && newSla === 110 && l.assignee !== "Unassigned") {
          addNotification(`Action: Send package details to ${l.name} (${l.id})`, 'info', 'emp', l.id, l.assignee);
        }

        // 3. Follow-up Reminder (DETAILS SENT Status) - FOR EMPLOYEE ONLY
        if (l.assignee !== "Unassigned" && l.status === "DETAILS SENT" && newSla === 0) {
          addNotification(`Overdue: It's been 1 hr since details sent to ${l.name}. Follow up now!`, 'warning', 'emp', l.id, l.assignee);
          addNotification(`SLA Update: ${l.assignee} follow-up overdue for ${l.id}.`, 'info', 'admin', l.id);
        }

        // 4. Critical Breach Alert (Admin only)
        if (l.assignee !== "Unassigned" && newSla === -1 && l.status === "NEW") {
          addNotification(`SLA BREACH: ${l.assignee} failed to connect with ${l.id}!`, 'danger', 'admin', l.id);
        }

        return { ...l, slaMinutesLeft: newSla, atRisk: newAtRisk };
      }));
    }, 60000); 
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setLeads(parsed);
        } catch (err) {
          console.error("Storage sync failed", err);
        }
      }
      if (e.key === "emi-crm-notifications" && e.newValue) {
        try {
          setNotifications(JSON.parse(e.newValue));
        } catch (err) {
          console.error("Notification sync failed", err);
        }
      }
      if (e.key === "emi-crm-emp-statuses" && e.newValue) {
        try {
          setEmpStatuses(JSON.parse(e.newValue));
        } catch (err) {
          console.error("Employee status sync failed", err);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  useEffect(() => {
    if (leads.length > 0) localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem("emi-crm-notifications", JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem("emi-crm-emp-statuses", JSON.stringify(empStatuses));
  }, [empStatuses]);

  useEffect(() => {
    if (messageTemplates.length > 0) localStorage.setItem("emi-crm-templates", JSON.stringify(messageTemplates));
  }, [messageTemplates]);

  useEffect(() => {
    if (storedFiles.length > 0) localStorage.setItem("emi-crm-files", JSON.stringify(storedFiles));
  }, [storedFiles]);

  const { users } = useRole();

  const findOptimalExecutive = () => {
    const available = users.filter(u => 
      u.role === "Sales Executive" && 
      (empStatuses[u.name] || "Available") === "Available"
    );

    if (available.length === 0) return null;

    // Pick executive with fewest active leads
    const executiveWorkloads = available.map(e => ({
      name: e.name,
      count: leads.filter(l => l.assignee === e.name && !["CONFIRMED", "LOST"].includes(l.status)).length
    }));

    // Find the one with minimum leads
    const optimal = executiveWorkloads.reduce((prev, curr) => 
      curr.count < prev.count ? curr : prev
    );

    // Auto-assigner respects the 5-lead cap strictly
    if (optimal.count >= 5) return null;

    return users.find(u => u.name === optimal.name) || null;
  };

  const addLead = (leadData: { name: string; phone: string; source: LeadSource; email?: string }, assignee?: string) => {
    const newId = `EMI-${10421 + leads.length}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Smart Auto-Assignment if no assignee specified
    let finalAssignee = assignee || "Unassigned";
    let autoLog = "";

    if (!assignee) {
      const optimal = findOptimalExecutive();
      if (optimal) {
        finalAssignee = optimal.name;
        autoLog = ` (Auto-assigned to ${optimal.name})`;
      }
    }

    const newLead: Lead = {
      id: newId, name: leadData.name, phone: leadData.phone, source: leadData.source, email: leadData.email,
      assignee: finalAssignee, status: "NEW",
      createdAt: nowTime,
      fullIsoDate: new Date().toISOString(),
      attempts: 0, slaMinutesLeft: finalAssignee !== "Unassigned" ? 10 : 0,
      timeline: [
        { time: nowTime, label: `Lead Created from ${leadData.source}${autoLog}`, by: "System", isMilestone: true },
        ...(finalAssignee !== "Unassigned" ? [{ time: nowTime, label: `Assigned to ${finalAssignee}`, by: "Auto", isMilestone: true }] : [])
      ],
    };
    setLeads(prev => [newLead, ...prev]);
    
    if (finalAssignee !== "Unassigned") {
      addNotification(`New Lead: ${newId} assigned to you`, 'info', 'emp', newId, finalAssignee);
    } else {
      addNotification(`CRITICAL: Lead ${newId} is UNASSIGNED!`, 'warning', 'admin', newId);
    }

    toast.success(`Lead Created: ${newId}${finalAssignee !== "Unassigned" ? ` assigned to ${finalAssignee}` : ''}`);
  };

  const updateEmployeeStatus = (empName: string, status: EmployeeStatus) => {
    setEmpStatuses(prev => ({ ...prev, [empName]: status }));
  };

  const assignLead = (leadId: string, employeeName: string, assignerName: string) => {
    const currentWorkload = leads.filter(l => l.assignee === employeeName && !["CONFIRMED", "LOST"].includes(l.status)).length;
    
    if (currentWorkload >= 5) {
      toast.warning("Heavy Workload Warning", { 
        description: `${employeeName} is already at full capacity (5/5). Reassigning anyway...` 
      });
    } else if (currentWorkload >= 4) {
      toast.info("High Workload Nudge", { 
        description: `${employeeName} has 4 active leads. Consider balancing the team.` 
      });
    }

    setLeads(prev => prev.map(l => {
      if (l.id !== leadId) return l;
      return {
        ...l, 
        assignee: employeeName, 
        assignedBy: assignerName,
        slaMinutesLeft: 10,
        timeline: [...l.timeline, { 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
          label: `Assigned to ${employeeName}`, 
          by: assignerName,
          isMilestone: true 
        }]
      };
    }));
    addNotification(`New Lead Assigned: ${leadId}`, 'info', 'emp', leadId, employeeName);
    toast.success(`Lead Assigned to ${employeeName}`);
  };

  const updateLeadStatus = (leadId: string, status: LeadStatus, note?: string, reason?: string, by?: string) => {
    setLeads(prev => prev.map(l => {
      if (l.id !== leadId || l.status === "CONFIRMED" || l.status === "LOST") return l;
      
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      let attempts = l.attempts;
      let sla = l.slaMinutesLeft;
      let finalStatus = status;

      if (status === "ATTEMPTED") {
        attempts += 1; sla = 120;
        if (attempts >= 3) {
          finalStatus = "LOST"; note = "COLD / UNRESPONSIVE (3 Attempts)"; sla = 0;
        }
      } 
      else if (status === "CONNECTED") sla = 120; // 2 hours
      else if (status === "DETAILS SENT") sla = 60; // 1 hour for follow up
      else if (status === "NEGOTIATING") sla = 1440; // 24 hours
      else if (status === "FOLLOW UP") sla = 720; // 12 hours
      else if (status === "CONFIRMED" || status === "LOST") sla = 0;

      if (finalStatus === "ATTEMPTED" || finalStatus === "CONNECTED") {
        removeNotificationByLead(l.id, "Call");
      }

      if (finalStatus === "DETAILS SENT") {
        removeNotificationByLead(l.id, "Send package");
        removeNotificationByLead(l.id, "Call");
      }

      if (finalStatus === "FOLLOW UP" || finalStatus === "CONFIRMED") {
        removeNotificationByLead(l.id, "Follow up");
      }

      if (finalStatus === "LOST") {
        addNotification(`LOST Lead: ${l.id} (${reason || "Unresponsive"})`, 'danger', 'admin', l.id);
        removeNotificationByLead(l.id);
      }

      if (finalStatus === "NEGOTIATING") {
        addNotification(`High Value: Lead ${l.id} is now NEGOTIATING!`, 'warning', 'admin', l.id);
      }

      const isMilestone = ["CONNECTED", "NEGOTIATING", "CONFIRMED", "LOST", "DETAILS SENT"].includes(finalStatus);

      return {
        ...l, status: finalStatus, attempts, slaMinutesLeft: sla,
        atRisk: undefined, timeline: [...l.timeline, { 
          time: now, 
          label: note || `Status: ${finalStatus}`, 
          by: by || "Employee",
          isMilestone 
        }]
      };
    }));
  };

  const updateLeadInfo = (leadId: string, info: Partial<Lead>, by?: string) => {
    setLeads(prev => prev.map(l => {
      if (l.id !== leadId || l.status === "CONFIRMED" || l.status === "LOST") return l;
      return {
        ...l, ...info,
        timeline: [...l.timeline, { time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), label: "Info Updated", by: by || "Employee" }]
      };
    }));
    toast.success("Lead Updated");
  };

  const sendMessage = (from: string, to: string, text: string) => {
    const msg = {
      id: Math.random().toString(36).substr(2, 9), from, to, text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [msg, ...prev]);
    toast.success("Message Sent");
  };

  const addNotification = (text: string, level: 'info' | 'warning' | 'danger', type: 'admin' | 'emp', leadId?: string, targetUser?: string) => {
    setNotifications(prev => {
      // Basic de-duplication: don't add the same message twice in the same minute
      const exists = prev.find(n => n.text === text && n.time === "Just now" && n.targetUser === targetUser);
      if (exists) return prev;
      
      const newNotif = {
        id: Math.random().toString(36).substr(2, 9),
        time: "Just now",
        text,
        level,
        type,
        leadId,
        targetUser
      };
      return [newNotif, ...prev].slice(0, 100);
    });
  };

  const addMessageTemplate = (template: Omit<MessageTemplate, "id" | "usageCount">) => {
    const newTemplate: MessageTemplate = {
      ...template,
      id: Math.random().toString(36).substr(2, 9),
      usageCount: 0,
      tags: template.tags || [],
    };
    setMessageTemplates(prev => [newTemplate, ...prev]);
    toast.success("Template Added");
  };

  const updateMessageTemplate = (id: string, template: Partial<MessageTemplate>) => {
    setMessageTemplates(prev => prev.map(t => t.id === id ? { ...t, ...template } : t));
    toast.success("Template Updated");
  };

  const deleteMessageTemplate = (id: string) => {
    setMessageTemplates(prev => prev.filter(t => t.id !== id));
    toast.success("Template Deleted");
  };

  const addStoredFile = (file: Omit<StoredFile, "id" | "uploadedAt">) => {
    const newFile: StoredFile = {
      ...file,
      id: Math.random().toString(36).substr(2, 9),
      uploadedAt: new Date().toISOString().split('T')[0]
    };
    setStoredFiles(prev => [newFile, ...prev]);
    toast.success("File Uploaded");
  };

  const deleteStoredFile = (id: string) => {
    setStoredFiles(prev => prev.filter(f => f.id !== id));
    toast.success("File Deleted");
  };

  const getLead = (id: string) => leads.find(l => l.id === id);

  const addQuote = (leadId: string, quote: Quote) => {
    setLeads(prev => prev.map(l => {
      if (l.id !== leadId) return l;
      return { ...l, quotes: [quote, ...(l.quotes || [])] };
    }));
    toast.success("Quote generated successfully");
  };

  const updateQuote = (leadId: string, quoteId: string, updatedQuote: Partial<Quote>) => {
    setLeads(prev => prev.map(l => {
      if (l.id !== leadId) return l;
      const newQuotes = (l.quotes || []).map(q => q.id === quoteId ? { ...q, ...updatedQuote } : q);
      return { ...l, quotes: newQuotes };
    }));
    toast.success("Quote updated");
  };

  const deleteQuote = (leadId: string, quoteId: string) => {
    setLeads(prev => prev.map(l => {
      if (l.id !== leadId) return l;
      return { ...l, quotes: (l.quotes || []).filter(q => q.id !== quoteId) };
    }));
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
