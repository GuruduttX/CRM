import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { HeroImage } from "@/lib/db/models/HeroImage";
import { config } from "@/config";

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const activeOnly = searchParams.get("activeOnly") === "true";
    
    let query: any = {};
    if (category) query.category = category;
    if (activeOnly) query.active_status = "Active";
    else query.active_status = { $ne: "Deleted" }; // Don't return soft-deleted by default

    const images = await HeroImage.find(query).sort({ created_at: -1 });
    return NextResponse.json({ success: true, data: images });
  } catch (error: any) {
    console.error("❌ API Error [GET /api/cms/images]:", error.message);
    return NextResponse.json({ success: false, error: "Failed to fetch images from database" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    
    const body = await request.json();
    
    // In a real app, you would upload the file to S3/Cloudinary here.
    // For now, we expect image_url to be provided (either absolute URL or relative if Local)
    // The Image Architecture requires absolute URLs.
    
    let finalUrl = body.image_url;
    if (finalUrl && finalUrl.startsWith("/")) {
      finalUrl = `${config.FRONTEND_URL}${finalUrl}`;
    }

    const newImage = new HeroImage({
      image_id: `img_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      title: body.title,
      destination: body.destination || "",
      category: body.category || "Standard",
      tags: body.tags || [],
      image_url: finalUrl,
      thumbnail_url: body.thumbnail_url || finalUrl,
      active_status: body.active_status || "Active"
    });

    await newImage.save();
    return NextResponse.json({ success: true, data: newImage }, { status: 201 });
  } catch (error: any) {
    console.error("❌ API Error [POST /api/cms/images]:", error.message);
    return NextResponse.json({ success: false, error: "Failed to create image record" }, { status: 500 });
  }
}
