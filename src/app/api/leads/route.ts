import { NextResponse } from "next/server";
import { leads } from "@/lib/crm-data";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "10");
  const search = searchParams.get("search") || "";
  const type = searchParams.get("type") || "all";

  let filteredLeads = [...leads];

  if (search) {
    filteredLeads = filteredLeads.filter(l => 
      l.id.toLowerCase().includes(search.toLowerCase()) || 
      l.name.toLowerCase().includes(search.toLowerCase())
    );
  }

  const total = filteredLeads.length;
  const start = (page - 1) * limit;
  const paginated = filteredLeads.slice(start, start + limit);

  return NextResponse.json({
    leads: paginated,
    total,
    page,
    totalPages: Math.ceil(total / limit)
  });
}

export async function POST(req: Request) {
  const body = await req.json();
  // Simulate saving to DB
  return NextResponse.json({ success: true, lead: body });
}
