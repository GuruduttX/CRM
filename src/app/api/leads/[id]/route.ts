import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { Lead } from "@/lib/db/models/Lead";

export async function GET(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    await connectToDatabase();
    const lead: any = await Lead.findOne({ lead_id: id }).lean();
    if (!lead) return NextResponse.json({ success: false, error: "Lead not found" }, { status: 404 });
    
    let dynamicSla = lead.slaMinutesLeft;
    if (lead.assignee && lead.assignee !== "Unassigned" && (lead.updated_at || lead.created_at)) {
      const lastUpdate = new Date(lead.updated_at || lead.created_at).getTime();
      const elapsedMinutes = Math.floor((Date.now() - lastUpdate) / 60000);
      
      let targetSla = 0;
      if (lead.status === "NEW") targetSla = 10;
      else if (lead.status === "ATTEMPTED") targetSla = 120;
      else if (lead.status === "ON CALL") targetSla = 30;
      else if (lead.status === "CONNECTED") targetSla = 120;
      else if (lead.status === "DETAILS SENT") targetSla = 60;
      else if (lead.status === "FOLLOW UP") targetSla = 60;
      else if (lead.status === "NEGOTIATING") targetSla = 120;
      
      if (targetSla > 0) dynamicSla = targetSla - elapsedMinutes;
    }
    lead.slaMinutesLeft = dynamicSla;

    return NextResponse.json({ success: true, data: lead });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    await connectToDatabase();
    const body = await req.json();
    
    // Use findOneAndUpdate instead of findById to use our custom string ID
    const updated = await Lead.findOneAndUpdate(
      { lead_id: id },
      { $set: body },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ success: false, error: "Lead not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
    } catch (error: any) {
      console.error(`❌ API Error [PUT /api/leads]:`, error.message);
      return NextResponse.json({ success: false, error: "Failed to update lead record" }, { status: 500 });
    }
}

export async function DELETE(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    await connectToDatabase();
    const deleted = await Lead.findOneAndDelete({ lead_id: id });
    if (!deleted) return NextResponse.json({ success: false, error: "Lead not found" }, { status: 404 });
    return NextResponse.json({ success: true, data: deleted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
