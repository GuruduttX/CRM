import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISavedQuote extends Document {
  quote_id: string; // The generated quote ID (e.g., QT-1234)
  destination: string; // The primary destination (e.g., Vrindavan)
  nights: number;
  days: number;
  totalCost: number; // The cost/selling price for display on the template card
  itinerarySummary: string[]; // E.g. ["Day 1: Arrival", "Day 2: Sightseeing"]
  createdBy: string;
  data: any; // The complete Quote object (from crm-data.ts)
  created_at: Date;
  updated_at: Date;
}

const SavedQuoteSchema = new Schema<ISavedQuote>(
  {
    quote_id: { type: String, required: true, unique: true, index: true },
    destination: { type: String, required: true },
    nights: { type: Number, required: true },
    days: { type: Number, required: true },
    totalCost: { type: Number, required: true },
    itinerarySummary: { type: [String], default: [] },
    createdBy: { type: String, default: "System" },
    data: { type: Schema.Types.Mixed, required: true } // Stores the entire massive nested Quote object
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

export const SavedQuote: Model<ISavedQuote> = mongoose.models.SavedQuote || mongoose.model<ISavedQuote>("SavedQuote", SavedQuoteSchema);
