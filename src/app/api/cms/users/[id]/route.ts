import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { CmsUser } from "@/lib/db/models/CmsUser";

export async function PUT(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    await connectToDatabase();
    const body = await req.json();
    
    const updated = await CmsUser.findOneAndUpdate(
      { user_id: id },
      { $set: body },
      { new: true, runValidators: true }
    );

    if (!updated) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    return NextResponse.json({ success: true, data: { ...updated.toObject(), id: updated.user_id } });
  } catch (error: any) {
    console.error(`❌ API Error [PUT /api/cms/users]:`, error.message);
    return NextResponse.json({ success: false, error: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    if (id === "C-ADMIN") {
      return NextResponse.json({ success: false, error: "Cannot delete master admin" }, { status: 403 });
    }

    await connectToDatabase();
    const deleted = await CmsUser.findOneAndDelete({ user_id: id });
    if (!deleted) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    return NextResponse.json({ success: true, data: deleted });
  } catch (error: any) {
    console.error(`❌ API Error [DELETE /api/cms/users]:`, error.message);
    return NextResponse.json({ success: false, error: "Failed to delete user" }, { status: 500 });
  }
}
