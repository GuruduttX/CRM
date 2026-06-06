import { connectToDatabase } from "@/lib/db/mongodb";
import { Lead } from "@/lib/db/models/Lead";
import { Notification } from "@/lib/db/models/Notification";

export async function processSLAs() {
  try {
    await connectToDatabase();

    const activeLeads = await Lead.find({
      status: { $nin: ["CONFIRMED", "LOST"] }
    });

    if (activeLeads.length === 0) return;

    const now = new Date();
    const notificationsToInsert: any[] = [];
    const leadsToUpdate: any[] = [];

    // Pre-fetch all notifications for these leads to minimize DB calls
    const activeLeadIds = activeLeads.map(l => l.lead_id);
    const existingNotifsArray = await Notification.find({ leadId: { $in: activeLeadIds } }).lean();
    const notifsByLeadId = existingNotifsArray.reduce((acc, notif) => {
      if (!acc[notif.leadId]) acc[notif.leadId] = [];
      acc[notif.leadId].push(notif);
      return acc;
    }, {} as Record<string, any[]>);

    for (const lead of activeLeads) {
      if (!lead.slaLastCheckedAt) {
        lead.slaLastCheckedAt = lead.created_at || now;
      }

      const elapsedMs = now.getTime() - lead.slaLastCheckedAt.getTime();
      const elapsedMinutes = Math.floor(elapsedMs / 60000);

      if (elapsedMinutes <= 0) continue;

      const existingNotifs = notifsByLeadId[lead.lead_id] || [];
      
      const alreadyNotified = (keyword: string) => {
        const allNotifs = [
          ...existingNotifs, 
          ...notificationsToInsert.filter(n => n.leadId === lead.lead_id)
        ];
        return allNotifs.some(n => n.text.includes(keyword));
      };

      const addNotification = (text: string, level: string, type: string, triggerSla: number, targetUser?: string) => {
        const simTimeMs = lead.slaLastCheckedAt.getTime() + (lead.slaMinutesLeft - triggerSla) * 60000;
        const simTime = new Date(simTimeMs);
        notificationsToInsert.push({
          notification_id: `NOTIF-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          time: simTime.toISOString(),
          text,
          level,
          type,
          leadId: lead.lead_id,
          targetUser,
          isRead: false,
          created_at: simTime
        });
      };

      const oldSla = lead.slaMinutesLeft;
      const newSla = oldSla - elapsedMinutes;

      // Check boundary crossings
      if (lead.assignee !== "Unassigned" && lead.status === "NEW") {
        if (oldSla > 5 && newSla <= 5 && newSla > 0 && !alreadyNotified("< 5 mins left")) {
          addNotification(`Pending: Call ${lead.name} (${lead.lead_id}) - < 5 mins left!`, 'warning', 'emp', 5, lead.assignee);
        }
        if (oldSla >= 0 && newSla <= -1 && !alreadyNotified("SLA BREACH")) {
          addNotification(`SLA BREACH: ${lead.assignee} failed to connect with ${lead.lead_id}!`, 'danger', 'admin', -1);
        }
      }

      if (lead.assignee !== "Unassigned" && lead.status === "ATTEMPTED") {
        if (oldSla > 15 && newSla <= 15 && newSla > 0 && !alreadyNotified("in 15 mins")) {
          addNotification(`Reminder: Retry calling ${lead.name} (${lead.lead_id}) in 15 mins.`, 'warning', 'emp', 15, lead.assignee);
        }
        if (oldSla > 0 && newSla <= 0 && !alreadyNotified("Second attempt")) {
          addNotification(`Overdue: Second attempt to call ${lead.name} is due now!`, 'danger', 'emp', 0, lead.assignee);
        }
      }

      if (lead.assignee !== "Unassigned" && lead.status === "CONNECTED") {
        if (oldSla > 110 && newSla <= 110 && newSla > 0 && !alreadyNotified("Send package details")) {
          addNotification(`Action: Send package details to ${lead.name} (${lead.lead_id})`, 'info', 'emp', 110, lead.assignee);
        }
        if (oldSla > 0 && newSla <= 0 && !alreadyNotified("Connected Overdue")) {
          addNotification(`Overdue: Send package details to ${lead.name} (${lead.lead_id}) now!`, 'danger', 'emp', 0, lead.assignee);
        }
      }

      if (lead.assignee !== "Unassigned" && lead.status === "DETAILS SENT") {
        if (oldSla > 0 && newSla <= 0 && !alreadyNotified("1 hr since details")) {
          addNotification(`Overdue: It's been 1 hr since details sent to ${lead.name}. Follow up now!`, 'warning', 'emp', 0, lead.assignee);
          addNotification(`SLA Update: ${lead.assignee} follow-up overdue for ${lead.lead_id}.`, 'info', 'admin', 0);
        }
      }

      if (lead.assignee !== "Unassigned" && lead.status === "FOLLOW UP") {
        if (oldSla > 60 && newSla <= 60 && newSla > 0 && !alreadyNotified("Follow up in 1 hr")) {
          addNotification(`Reminder: Follow up with ${lead.name} (${lead.lead_id}) in 1 hour.`, 'info', 'emp', 60, lead.assignee);
        }
        if (oldSla > 0 && newSla <= 0 && !alreadyNotified("Follow up overdue")) {
          addNotification(`Overdue: Scheduled follow up for ${lead.name} (${lead.lead_id}) is due now!`, 'danger', 'emp', 0, lead.assignee);
        }
      }

      if (lead.assignee !== "Unassigned" && lead.status === "NEGOTIATING") {
        if (oldSla > 120 && newSla <= 120 && newSla > 0 && !alreadyNotified("Negotiating in 2 hrs")) {
          addNotification(`Reminder: Touch base with ${lead.name} (${lead.lead_id}) regarding negotiations in 2 hours.`, 'info', 'emp', 120, lead.assignee);
        }
        if (oldSla > 0 && newSla <= 0 && !alreadyNotified("Negotiating overdue")) {
          addNotification(`Overdue: Negotiation touchpoint for ${lead.name} (${lead.lead_id}) is overdue!`, 'danger', 'emp', 0, lead.assignee);
        }
      }

      lead.slaMinutesLeft = newSla;
      lead.slaLastCheckedAt = new Date(lead.slaLastCheckedAt.getTime() + elapsedMinutes * 60000);
      
      leadsToUpdate.push(lead);
    }

    if (notificationsToInsert.length > 0) {
      await Notification.insertMany(notificationsToInsert);
    }

    if (leadsToUpdate.length > 0) {
      const bulkOps = leadsToUpdate.map(l => ({
        updateOne: {
          filter: { _id: l._id },
          update: { $set: { slaMinutesLeft: l.slaMinutesLeft, slaLastCheckedAt: l.slaLastCheckedAt } }
        }
      }));
      await Lead.bulkWrite(bulkOps);
    }
  } catch (error: any) {
    console.error("Failed to process SLAs:", error.message, error.stack);
  }
}
