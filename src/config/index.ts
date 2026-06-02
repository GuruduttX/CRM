import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.string().default("3000"),
  
  FRONTEND_URL: z.string().url().default("http://localhost:3000"),
  BACKEND_URL: z.string().url().default("http://localhost:3000"),
  
  MONGODB_URI: z.string().url("MONGODB_URI must be a valid URL"),
  
  JWT_SECRET: z.string().min(10, "JWT_SECRET must be at least 10 characters"),
  JWT_REFRESH_SECRET: z.string().min(10, "JWT_REFRESH_SECRET must be at least 10 characters"),
  
  CMS_STORAGE_PROVIDER: z.enum(["local", "cloudinary", "aws-s3"]).default("local"),
  CMS_STORAGE_URL: z.string().url("CMS_STORAGE_URL must be a valid URL").optional(),
  CMS_STORAGE_BUCKET: z.string().optional(),
  CMS_STORAGE_KEY: z.string().optional(),
  CMS_STORAGE_SECRET: z.string().optional(),
  
  OPENAI_API_KEY: z.string().optional(),
});

// We only parse process.env on the server side
// Next.js warns about process.env in edge/client, so we make this robust.
let _config: z.infer<typeof envSchema> | null = null;

export function getConfig() {
  if (typeof window !== "undefined") {
    // Client-side execution: returning default/safe values
    return {
      FRONTEND_URL: process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000",
      CMS_STORAGE_URL: process.env.NEXT_PUBLIC_CMS_STORAGE_URL || "http://localhost:3000/uploads",
      CMS_STORAGE_PROVIDER: "local",
      NODE_ENV: "development",
    } as any; 
  }

  if (!_config) {
    try {
      _config = envSchema.parse(process.env);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("❌ Invalid environment variables:", JSON.stringify(error.format(), null, 2));
        throw new Error("Invalid environment variables. See logs above.");
      }
      throw error;
    }
  }
  return _config;
}

export const config = getConfig();
