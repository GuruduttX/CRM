import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  user_id: string; // Like E01, E02 (or UUID)
  name: string;
  initials: string;
  email: string;
  role: "Sales Executive" | "Team Leader" | "Admin / Owner";
  status: "Available" | "Busy" | "Break";
  stats: {
    activeLeads: number;
    callsDone: number;
    detailsSent: number;
    converted: number;
    lost: number;
    overdue: number;
    conversionRate: number;
  };
  created_at: Date;
  updated_at: Date;
}

const UserSchema = new Schema<IUser>(
  {
    user_id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    initials: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: { type: String, enum: ["Sales Executive", "Team Leader", "Admin / Owner"], required: true },
    status: { type: String, enum: ["Available", "Busy", "Break"], default: "Available" },
    stats: {
      activeLeads: { type: Number, default: 0 },
      callsDone: { type: Number, default: 0 },
      detailsSent: { type: Number, default: 0 },
      converted: { type: Number, default: 0 },
      lost: { type: Number, default: 0 },
      overdue: { type: Number, default: 0 },
      conversionRate: { type: Number, default: 0 },
    }
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
