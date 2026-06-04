import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { CrmAsset } from "@/lib/db/models/CmsRecord";

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const assetType = searchParams.get("type");
    const userId = searchParams.get("userId");

    let query: any = {};
    if (assetType) query.assetType = assetType;
    if (userId) {
      query.$or = [
        { "data.ownerId": userId },
        { "data.ownerId": { $exists: false } },
        { "data.ownerId": "system" }
      ];
    }

    const assets = await CrmAsset.find(query).lean();
    return NextResponse.json({ success: true, data: assets });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to fetch CRM assets" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { assetType, data } = body;

    const newAsset = new CrmAsset({
      assetType,
      asset_id: data.id || `AST-${Date.now()}`,
      data
    });

    await newAsset.save();
    return NextResponse.json({ success: true, data: newAsset }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to create CRM asset" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { assetType, asset_id, data } = body;

    const updated = await CrmAsset.findOneAndUpdate(
      { assetType, asset_id },
      { $set: { data } },
      { new: true }
    );

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to update CRM asset" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const assetType = searchParams.get("type");
    const asset_id = searchParams.get("id");

    await CrmAsset.findOneAndDelete({ assetType: assetType as any, asset_id });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to delete CRM asset" }, { status: 500 });
  }
}
