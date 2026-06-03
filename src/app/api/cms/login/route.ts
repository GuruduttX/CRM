import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { CmsUser } from "@/lib/db/models/CmsUser";

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const { email, password } = body;
    if (!email || !password) {
      return NextResponse.json({ success: false, error: "Missing email or password" }, { status: 400 });
    }

    const user = await CmsUser.findOne({ email: email.toLowerCase() });
    
    if (!user || user.password !== password) {
      return NextResponse.json({ success: false, error: "Invalid email or password" }, { status: 401 });
    }

    // In a real production app, we would issue a JWT here.
    // For this CMS, we return the user ID to store in local storage to match current logic.
    return NextResponse.json({ 
      success: true, 
      data: { ...user.toObject(), id: user.user_id } 
    });
  } catch (error: any) {
    console.error("❌ API Error [POST /api/cms/login]:", error.message);
    return NextResponse.json({ success: false, error: "Authentication failed" }, { status: 500 });
  }
}
