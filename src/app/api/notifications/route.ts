import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { Notification } from "@/lib/db/models/Notification";
import { processSLAs } from "@/lib/sla-engine";

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    await processSLAs();
    const { searchParams } = new URL(req.url);
    const targetUser = searchParams.get("targetUser");

    // Fetch notifications (admin sees all, employee sees only theirs + global)
    let query: any = { isRead: false };
    if (targetUser && targetUser !== "Admin / Owner") {
      query.$or = [{ targetUser }, { targetUser: { $exists: false } }];
    }

    const notifications = await Notification.find(query).sort({ created_at: -1 }).limit(100);
    return NextResponse.json({ success: true, data: notifications });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to fetch notifications" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const existing = await Notification.findOne({ text: body.text, leadId: body.leadId, isRead: false });
    if (existing) {
      return NextResponse.json({ success: true, data: existing }, { status: 200 });
    }

    const newNotif = new Notification({
      notification_id: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      time: "Just now",
      text: body.text,
      level: body.level,
      type: body.type,
      leadId: body.leadId,
      targetUser: body.targetUser
    });

    await newNotif.save();
    return NextResponse.json({ success: true, data: newNotif }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to create notification" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const leadId = searchParams.get("leadId");

    let query: any = {};
    if (id) query.notification_id = id;
    if (leadId) query.leadId = leadId; // E.g., dismiss all for lead

    if (Object.keys(query).length === 0) {
      // Clear all
      await Notification.updateMany({}, { $set: { isRead: true } });
    } else {
      await Notification.updateMany(query, { $set: { isRead: true } });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to dismiss notification" }, { status: 500 });
  }
}
