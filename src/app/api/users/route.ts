import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { User } from "@/lib/db/models/User";

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    
    // Sort by name or role, for now just fetch all
    const users = await User.find({}).sort({ role: 1, name: 1 });
    
    return NextResponse.json({ success: true, data: users });
  } catch (error: any) {
    console.error("❌ API Error [GET /api/users]:", error.message);
    return NextResponse.json({ success: false, error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const user_id = body.meId || `E-${Math.floor(Math.random() * 1000)}`;
    const initials = body.name.split(" ").map((n: string) => n[0]).join("").toUpperCase();

    const newUser = new User({
      user_id,
      name: body.name,
      initials,
      email: body.email.toLowerCase(),
      role: body.role,
      status: "Available"
    });

    await newUser.save();
    return NextResponse.json({ success: true, data: newUser }, { status: 201 });
  } catch (error: any) {
    console.error("❌ API Error [POST /api/users]:", error.message);
    return NextResponse.json({ success: false, error: "Failed to create user" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { user_id, status } = body;
    
    if (!user_id || !status) {
      return NextResponse.json({ success: false, error: "Missing parameters" }, { status: 400 });
    }

    const updated = await User.findOneAndUpdate(
      { user_id },
      { $set: { status } },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error(`❌ API Error [PUT /api/users]:`, error.message);
    return NextResponse.json({ success: false, error: "Failed to update user status" }, { status: 500 });
  }
}
