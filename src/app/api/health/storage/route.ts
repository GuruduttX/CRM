import { NextResponse } from "next/server";
import { config } from "@/config";

export async function GET() {
  try {
    // In a real scenario, this would ping S3/Cloudinary using their SDKs
    // For now, it just verifies configuration validity
    
    const isConfigured = !!config.CMS_STORAGE_URL && !!config.CMS_STORAGE_PROVIDER;
    
    if (isConfigured) {
      return NextResponse.json({ 
        status: "operational",
        provider: config.CMS_STORAGE_PROVIDER,
        baseUrl: config.CMS_STORAGE_URL,
        message: "Storage configuration is valid"
      });
    } else {
      return NextResponse.json({ 
        status: "degraded",
        provider: config.CMS_STORAGE_PROVIDER,
        message: "Storage URL is missing from environment"
      }, { status: 503 });
    }
  } catch (error: any) {
    return NextResponse.json({ 
      status: "error",
      message: "Storage configuration failed",
      details: error.message
    }, { status: 500 });
  }
}
