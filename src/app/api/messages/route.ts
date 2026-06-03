import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { Message } from "@/lib/db/models/Message";

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    
    // Fetch last 50 messages
    const messages = await Message.find()
      .sort({ created_at: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({ success: true, data: messages });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to fetch messages" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const newMessage = new Message({
      message_id: `MSG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      from: body.from,
      to: body.to,
      text: body.text,
      time: body.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    await newMessage.save();
    return NextResponse.json({ success: true, data: newMessage }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to create message" }, { status: 500 });
  }
}
