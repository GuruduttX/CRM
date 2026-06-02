import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";
import { config } from "@/config";

export async function GET() {
  const healthStatus: Record<string, any> = {
    status: "ok",
    timestamp: new Date().toISOString(),
    environment: config.NODE_ENV,
    storage_provider: config.CMS_STORAGE_PROVIDER,
    services: {
      database: "unknown"
    }
  };

  try {
    await connectToDatabase();
    
    // Check mongoose connection state
    // 0: disconnected, 1: connected, 2: connecting, 3: disconnecting
    const state = mongoose.connection.readyState;
    if (state === 1) {
      healthStatus.services.database = "connected";
    } else {
      healthStatus.services.database = `error (state: ${state})`;
      healthStatus.status = "degraded";
    }
  } catch (error: any) {
    healthStatus.services.database = "failed";
    healthStatus.status = "error";
    healthStatus.error = error.message;
  }

  return NextResponse.json(healthStatus, { 
    status: healthStatus.status === "ok" ? 200 : 503 
  });
}
