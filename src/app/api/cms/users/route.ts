import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { CmsUser } from "@/lib/db/models/CmsUser";

export async function GET() {
  try {
    await connectToDatabase();
    
    // Seed initial users if DB is empty
    const count = await CmsUser.countDocuments();
    if (count === 0) {
      await CmsUser.insertMany([
        { user_id: "C-ADMIN", name: "CMS Admin", email: "cmsadmin@demo.com", password: "admin123", role: "CMS Admin" },
        { user_id: "C-OPERATOR", name: "Content Operator", email: "operator@demo.com", password: "operator123", role: "CMS Operator" },
      ]);
    }

    const users = await CmsUser.find().lean();
    
    // Map to frontend interface (id instead of user_id)
    const formatted = users.map((u: any) => ({
      ...u,
      id: u.user_id
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    console.error("❌ API Error [GET /api/cms/users]:", error.message);
    return NextResponse.json({ success: false, error: "Failed to fetch CMS users" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const existing = await CmsUser.findOne({ email: body.email.toLowerCase() });
    if (existing) {
      return NextResponse.json({ success: false, error: "User with this email already exists" }, { status: 400 });
    }

    const newUser = new CmsUser({
      user_id: `C-${Date.now()}`,
      name: body.name,
      email: body.email.toLowerCase(),
      password: body.password,
      role: body.role || "CMS Operator"
    });

    await newUser.save();
    return NextResponse.json({ success: true, data: { ...newUser.toObject(), id: newUser.user_id } });
  } catch (error: any) {
    console.error("❌ API Error [POST /api/cms/users]:", error.message);
    return NextResponse.json({ success: false, error: "Failed to create CMS user" }, { status: 500 });
  }
}
