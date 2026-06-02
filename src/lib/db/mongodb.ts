import mongoose from "mongoose";
import { config } from "@/config";

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

export async function connectToDatabase() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    let uri = config.MONGODB_URI;

    // Fallback to memory server for local testing if dummy URI is detected
    if (uri.includes("dummy") || uri.includes("test") && process.env.NODE_ENV !== "production") {
      console.log("⚠️ Dummy MongoDB URI detected. Spinning up in-memory server for testing...");
      try {
        const { MongoMemoryServer } = require("mongodb-memory-server");
        const mongoServer = await MongoMemoryServer.create();
        uri = mongoServer.getUri();
        console.log(`✅ In-memory MongoDB running at ${uri}`);
      } catch (e) {
        console.warn("Could not start MongoMemoryServer, using original URI", e);
      }
    }

    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    console.log(`🔌 Connecting to MongoDB Database at ${uri}...`);
    cached.promise = mongoose.connect(uri, opts).then((mongooseInstance) => {
      console.log("✅ Successfully connected to MongoDB");
      return mongooseInstance;
    }).catch(err => {
      console.error("❌ MongoDB connection failed:", err);
      cached.promise = null;
      throw err;
    });
  }
  
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }
  
  return cached.conn;
}

// Handle graceful shutdown
if (typeof process !== "undefined") {
  process.on("SIGINT", async () => {
    if (cached.conn) {
      await mongoose.connection.close();
      console.log("MongoDB connection closed gracefully on SIGINT");
      process.exit(0);
    }
  });
}
