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

    for (const lead of activeLeads) {
      if (!lead.slaLastCheckedAt) {
        lead.slaLastCheckedAt = lead.created_at || now;
      }

      const elapsedMs = now.getTime() - lead.slaLastCheckedAt.getTime();
      const elapsedMinutes = Math.floor(elapsedMs / 60000);

      if (elapsedMinutes <= 0) continue;

      // Fetch existing notifications for this lead to avoid duplicates
      const existingNotifs = await Notification.find({ leadId: lead.lead_id }).lean();
      
      const alreadyNotified = (keyword: string) => {
        const allNotifs = [
          ...existingNotifs, 
          ...notificationsToInsert.filter(n => n.leadId === lead.lead_id)
        ];
        return allNotifs.some(n => n.text.includes(keyword));
      };

      let currentSla = lead.slaMinutesLeft;

      for (let m = 1; m <= elapsedMinutes; m++) {
        currentSla -= 1;
        const simTime = new Date(lead.slaLastCheckedAt.getTime() + m * 60000);

        const addNotification = (text: string, level: string, type: string, targetUser?: string) => {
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

        if (lead.assignee !== "Unassigned" && lead.status === "NEW" && currentSla <= 5 && currentSla > 0 && !alreadyNotified("< 5 mins left")) {
          addNotification(`Pending: Call ${lead.name} (${lead.lead_id}) - < 5 mins left!`, 'warning', 'emp', lead.assignee);
        }
        if (lead.status === "ATTEMPTED" && currentSla <= 15 && currentSla > 0 && lead.assignee !== "Unassigned" && !alreadyNotified("in 15 mins")) {
          addNotification(`Reminder: Retry calling ${lead.name} (${lead.lead_id}) in 15 mins.`, 'warning', 'emp', lead.assignee);
        }
        if (lead.status === "ATTEMPTED" && currentSla <= 0 && lead.assignee !== "Unassigned" && !alreadyNotified("Second attempt")) {
          addNotification(`Overdue: Second attempt to call ${lead.name} is due now!`, 'danger', 'emp', lead.assignee);
        }
        if (lead.status === "CONNECTED" && currentSla <= 110 && currentSla > 0 && lead.assignee !== "Unassigned" && !alreadyNotified("Send package details")) {
          addNotification(`Action: Send package details to ${lead.name} (${lead.lead_id})`, 'info', 'emp', lead.assignee);
        }
        if (lead.assignee !== "Unassigned" && lead.status === "DETAILS SENT" && currentSla <= 0 && !alreadyNotified("1 hr since details")) {
          addNotification(`Overdue: It's been 1 hr since details sent to ${lead.name}. Follow up now!`, 'warning', 'emp', lead.assignee);
          addNotification(`SLA Update: ${lead.assignee} follow-up overdue for ${lead.lead_id}.`, 'info', 'admin');
        }
        if (lead.assignee !== "Unassigned" && currentSla <= -1 && lead.status === "NEW" && !alreadyNotified("SLA BREACH")) {
          addNotification(`SLA BREACH: ${lead.assignee} failed to connect with ${lead.lead_id}!`, 'danger', 'admin');
        }
      }

      lead.slaMinutesLeft = currentSla;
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
  } catch (error) {
    console.error("Failed to process SLAs:", error);
  }
}
