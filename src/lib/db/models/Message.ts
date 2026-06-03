import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMessage extends Document {
  message_id: string;
  from: string;
  to: string;
  text: string;
  time: string;
  created_at: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    message_id: { type: String, required: true, unique: true, index: true },
    from: { type: String, required: true },
    to: { type: String, required: true },
    text: { type: String, required: true },
    time: { type: String, required: true },
  },
  {
    timestamps: { createdAt: "created_at" },
  }
);

export const Message: Model<IMessage> = mongoose.models.Message || mongoose.model<IMessage>("Message", MessageSchema);
