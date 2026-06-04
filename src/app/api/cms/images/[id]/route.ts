import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { HeroImage } from "@/lib/db/models/HeroImage";

export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    await connectToDatabase();
    const body = await request.json();
    
    // We update based on the auto-generated image_id
    const updated = await HeroImage.findOneAndUpdate(
      { image_id: id },
      { $set: body },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ success: false, error: "Image not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error(`❌ API Error [PUT /api/cms/images]:`, error.message);
    return NextResponse.json({ success: false, error: "Failed to update image record" }, { status: 500 });
  }
}

export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    await connectToDatabase();
    
    // Soft delete architecture
    const deleted = await HeroImage.findOneAndUpdate(
      { image_id: id },
      { $set: { active_status: "Deleted" } },
      { new: true }
    );

    if (!deleted) {
      return NextResponse.json({ success: false, error: "Image not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: deleted });
  } catch (error: any) {
    console.error(`❌ API Error [DELETE /api/cms/images]:`, error.message);
    return NextResponse.json({ success: false, error: "Failed to delete image record" }, { status: 500 });
  }
}
