import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICmsUser extends Document {
  user_id: string; // e.g. C-ADMIN
  name: string;
  email: string;
  password?: string;
  role: "CMS Admin" | "CMS Operator";
  created_at: Date;
  updated_at: Date;
}

const CmsUserSchema = new Schema<ICmsUser>(
  {
    user_id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String }, // Storing in plain text for demo, Hash in prod
    role: { type: String, enum: ["CMS Admin", "CMS Operator"], default: "CMS Operator" },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

export const CmsUser: Model<ICmsUser> = mongoose.models.CmsUser || mongoose.model<ICmsUser>("CmsUser", CmsUserSchema);
