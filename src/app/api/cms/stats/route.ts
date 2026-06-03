import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";

import { HeroImage } from "@/lib/db/models/HeroImage";
import { CmsRecord } from "@/lib/db/models/CmsRecord";
import { CmsUser } from "@/lib/db/models/CmsUser";

export async function GET() {
  try {
    await connectToDatabase();
    
    // Aggregation pipelines for CmsRecords (grouped by collectionName)
    const records = await CmsRecord.aggregate([
      { $group: { _id: "$collectionName", count: { $sum: 1 } } }
    ]);
    
    const recordCounts = records.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    const stats = {
      images: await HeroImage.countDocuments(),
      hotels: recordCounts["hotels"] || 0,
      transport: recordCounts["transport"] || 0,
      services: recordCounts["services"] || 0,
      offices: recordCounts["offices"] || 0,
      users: await CmsUser.countDocuments()
    };

    return NextResponse.json({ success: true, data: stats });
  } catch (error: any) {
    console.error("❌ API Error [GET /api/cms/stats]:", error.message);
    return NextResponse.json({ success: false, error: "Failed to fetch stats" }, { status: 500 });
  }
}
