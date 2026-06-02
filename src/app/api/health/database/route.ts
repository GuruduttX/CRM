import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";

export async function GET() {
  try {
    await connectToDatabase();
    
    const state = mongoose.connection.readyState;
    if (state === 1) {
      // Execute a ping to verify read/write capability
      await mongoose.connection.db?.admin().ping();
      
      return NextResponse.json({ 
        status: "connected",
        message: "Successfully connected to MongoDB",
        poolSize: (mongoose.connection as any).client?.s?.options?.maxPoolSize || "unknown"
      });
    } else {
      return NextResponse.json({ 
        status: "disconnected",
        state: state
      }, { status: 503 });
    }
  } catch (error: any) {
    return NextResponse.json({ 
      status: "error",
      message: "Database connection failed",
      details: error.message
    }, { status: 500 });
  }
}
