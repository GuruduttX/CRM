import mongoose, { Schema, Document, Model } from "mongoose";

export interface IHeroImage extends Document {
  image_id: string;
  title: string;
  destination?: string;
  category: string; // The Template Category
  tags: string[];
  image_url: string;
  thumbnail_url?: string;
  active_status: "Active" | "Archived" | "Deleted";
  created_at: Date;
  updated_at: Date;
}

const HeroImageSchema = new Schema<IHeroImage>(
  {
    image_id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    destination: { type: String },
    category: { type: String, required: true },
    tags: { type: [String], default: [] },
    image_url: { type: String, required: true },
    thumbnail_url: { type: String },
    active_status: {
      type: String,
      enum: ["Active", "Archived", "Deleted"],
      default: "Active",
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

// Optimize search queries
HeroImageSchema.index({ category: 1, active_status: 1 });
HeroImageSchema.index({ tags: 1 });
HeroImageSchema.index({ title: "text", destination: "text" });

// Prevent mongoose from compiling the model multiple times in Next.js
export const HeroImage: Model<IHeroImage> =
  mongoose.models.HeroImage || mongoose.model<IHeroImage>("HeroImage", HeroImageSchema);
