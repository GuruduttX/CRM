import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { CmsRecord } from "@/lib/db/models/CmsRecord";

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const collectionName = searchParams.get("collection");

    let query: any = {};
    if (collectionName) query.collectionName = collectionName;

    const records = await CmsRecord.find(query).lean();
    return NextResponse.json({ success: true, data: records });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to fetch CMS records" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { collectionName, data } = body;

    const newRecord = new CmsRecord({
      collectionName,
      record_id: data.id || `REC-${Date.now()}`,
      data
    });

    await newRecord.save();
    return NextResponse.json({ success: true, data: newRecord }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to create CMS record" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { collectionName, record_id, data } = body;

    const updated = await CmsRecord.findOneAndUpdate(
      { collectionName, record_id },
      { $set: { data } },
      { new: true }
    );

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to update CMS record" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const collectionName = searchParams.get("collection");
    const record_id = searchParams.get("id");

    await CmsRecord.findOneAndDelete({ collectionName, record_id });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to delete CMS record" }, { status: 500 });
  }
}
