import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { User } from "@/lib/db/models/User";
import { Lead } from "@/lib/db/models/Lead";
import { CmsRecord, CrmAsset } from "@/lib/db/models/CmsRecord";

// Initial Mock Data Sources
import { employees, leads, initialMessageTemplates, initialStoredFiles } from "@/lib/crm-data";
import { OFFICES } from "@/lib/cms/offices";

// Temporary import trick to get the initialData structure without crashing
import * as fs from "fs";
import * as path from "path";

export async function GET() {
  try {
    await connectToDatabase();

    let logs: string[] = [];

    // 1. Seed Users
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      const userDocs = employees.map(emp => ({
        user_id: emp.id,
        name: emp.name,
        initials: emp.initials,
        email: `${emp.initials.toLowerCase()}@experiencemyindia.com`, // Dummy email
        role: emp.role,
        status: emp.status,
        stats: {
          activeLeads: emp.activeLeads,
          callsDone: emp.callsDone,
          detailsSent: emp.detailsSent,
          converted: emp.converted,
          lost: emp.lost,
          overdue: emp.overdue,
          conversionRate: emp.conversionRate
        }
      }));
      await User.insertMany(userDocs);
      logs.push(`✅ Seeded ${userDocs.length} users.`);
    } else {
      logs.push(`⏭️ Users already exist. Skipping.`);
    }

    // 2. Seed Leads
    const leadCount = await Lead.countDocuments();
    if (leadCount === 0) {
      const leadDocs = leads.map(l => ({
        lead_id: l.id,
        name: l.name,
        phone: l.phone,
        email: l.email,
        source: l.source,
        assignee: l.assignee,
        assignedBy: l.assignedBy,
        status: l.status,
        destination: l.destination,
        travelDates: l.travelDates,
        budget: l.budget,
        travellers: l.travellers,
        vehicle: l.vehicle,
        hotel: l.hotel,
        specialRequests: l.specialRequests,
        attempts: l.attempts,
        slaMinutesLeft: l.slaMinutesLeft,
        atRisk: l.atRisk,
        nextFollowUp: l.nextFollowUp,
        objection: l.objection,
        lostReason: l.lostReason,
        timeline: l.timeline,
        quotes: l.quotes || [],
        created_at: new Date(l.fullIsoDate),
      }));
      await Lead.insertMany(leadDocs);
      logs.push(`✅ Seeded ${leadDocs.length} leads.`);
    } else {
      logs.push(`⏭️ Leads already exist. Skipping.`);
    }

    // 3. Seed CMS Data (Offices)
    const officeCount = await CmsRecord.countDocuments({ collectionName: "offices" });
    if (officeCount === 0) {
      const officeDocs = OFFICES.map(o => ({
        collectionName: "offices",
        record_id: o.id,
        data: o
      }));
      await CmsRecord.insertMany(officeDocs);
      logs.push(`✅ Seeded ${officeDocs.length} offices.`);
    }

    // 4. Seed CRM Assets
    const assetCount = await CrmAsset.countDocuments();
    if (assetCount === 0) {
      const msgDocs = initialMessageTemplates.map(m => ({
        assetType: "MessageTemplate",
        asset_id: m.id,
        data: m
      }));
      const fileDocs = initialStoredFiles.map(f => ({
        assetType: "StoredFile",
        asset_id: f.id,
        data: f
      }));
      await CrmAsset.insertMany([...msgDocs, ...fileDocs]);
      logs.push(`✅ Seeded ${msgDocs.length} messages and ${fileDocs.length} files.`);
    } else {
      logs.push(`⏭️ Assets already exist. Skipping.`);
    }

    return NextResponse.json({ success: true, logs });
  } catch (error: any) {
    console.error("Seeding Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
