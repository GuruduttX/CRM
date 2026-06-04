import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { Lead } from "@/lib/db/models/Lead";
import { processSLAs } from "@/lib/sla-engine";

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    await processSLAs();
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const search = searchParams.get("search") || "";

    let query: any = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { lead_id: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } }
        ]
      };
    }

    const role = searchParams.get("role");
    const employee = searchParams.get("employee");
    if (role === "Sales Executive" && employee) {
      query.assignee = employee;
    }

    const total = await Lead.countDocuments(query);
    const leads = await Lead.find(query)
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(); // Faster for reading large JSONs like quotes

    return NextResponse.json({
      success: true,
      leads,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error: any) {
    console.error("❌ API Error [GET /api/leads]:", error.message);
    return NextResponse.json({ success: false, error: "Failed to fetch leads" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    // Generate Lead ID (Normally you'd use a counter sequence in Mongo, but we'll use a fast random one or timestamp-based for now to mimic old EMI-1042X logic)
    const count = await Lead.countDocuments();
    const newId = `EMI-${10421 + count + Math.floor(Math.random() * 100)}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newLead = new Lead({
      lead_id: newId,
      name: body.name,
      phone: body.phone,
      source: body.source,
      email: body.email,
      assignee: body.assignee || "Unassigned",
      status: "NEW",
      attempts: 0,
      slaMinutesLeft: body.assignee && body.assignee !== "Unassigned" ? 10 : 0,
      timeline: [
        { time: nowTime, label: `Lead Created from ${body.source}`, by: "System", isMilestone: true },
        ...(body.assignee && body.assignee !== "Unassigned" ? [{ time: nowTime, label: `Assigned to ${body.assignee}`, by: "Auto", isMilestone: true }] : [])
      ],
      quotes: []
    });

    await newLead.save();

    return NextResponse.json({ success: true, lead: newLead }, { status: 201 });
  } catch (error: any) {
    console.error("❌ API Error [POST /api/leads]:", error.message);
    return NextResponse.json({ success: false, error: "Failed to create lead" }, { status: 500 });
  }
}
