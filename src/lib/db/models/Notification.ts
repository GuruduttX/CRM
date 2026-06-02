import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotification extends Document {
  notification_id: string;
  time: string; // ISO String or relative time placeholder
  text: string;
  level: "info" | "warning" | "danger";
  type: "admin" | "emp";
  leadId?: string;
  targetUser?: string;
  isRead: boolean;
  created_at: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    notification_id: { type: String, required: true, unique: true, index: true },
    time: { type: String, default: () => new Date().toISOString() },
    text: { type: String, required: true },
    level: { type: String, enum: ["info", "warning", "danger"], required: true },
    type: { type: String, enum: ["admin", "emp"], required: true },
    leadId: { type: String },
    targetUser: { type: String, index: true }, // Fast lookup for specific employees
    isRead: { type: Boolean, default: false }
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false }, // Notifications usually aren't updated, just read/deleted
  }
);

// TTL index to automatically clear old notifications after 30 days
NotificationSchema.index({ created_at: 1 }, { expireAfterSeconds: 2592000 });

export const Notification: Model<INotification> = mongoose.models.Notification || mongoose.model<INotification>("Notification", NotificationSchema);
