import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { Lead } from "@/lib/db/models/Lead";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // 1. SECURITY CHECK: Validate the secret key
    if (body.secretKey !== process.env.INCOMING_LEADS_SECRET_KEY) {
      return NextResponse.json({ error: "Unauthorized: Invalid Secret Key" }, { status: 401 });
    }

    await connectToDatabase();

    // Generate a unique Lead ID (e.g. EMI-10499)
    const randomSuffix = Math.floor(10000 + Math.random() * 90000); // 5 digit number
    const generatedLeadId = `EMI-${randomSuffix}`;

    // 2. Data Mapping & Creation
    const newLead = await Lead.create({
      lead_id: generatedLeadId,
      name: body.name || "Unknown Web Lead",
      phone: body.mobileNumber || body.phone || "No Phone",
      email: body.email || "",
      destination: body.destination || "General Inquiry",
      source: body.source || "External API",
      status: "New",
      attempts: 0,
      slaMinutesLeft: 10,
      assignee: "Unassigned", // By default, incoming leads are unassigned
      timeline: [
        {
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          label: "Lead received from API webhook",
          by: "System",
          isMilestone: true
        }
      ],
      created_at: new Date(),
      updated_at: new Date()
    });

    return NextResponse.json({ success: true, lead_id: newLead.lead_id, _id: newLead._id });

  } catch (error) {
    console.error("Webhook Error creating lead:", error);
    return NextResponse.json({ error: "Server Error processing webhook" }, { status: 500 });
  }
}
