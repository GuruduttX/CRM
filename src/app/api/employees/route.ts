import { NextResponse } from "next/server";
import { employees } from "@/lib/crm-data";

export async function GET() {
  return NextResponse.json(employees);
}
