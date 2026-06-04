import mongoose, { Schema, Document, Model } from "mongoose";

// The Lead model is large because it contains embedded Quotes and Timelines
// We use Schema.Types.Mixed for deep, flexible structures like editableItinerary

export interface ILead extends Document {
  lead_id: string; // e.g. EMI-10421
  name: string;
  phone: string;
  email?: string;
  source: string;
  assignee: string; // User's name or "Unassigned"
  assignedBy?: string;
  status: string;
  
  // High level trip details mapped from CRM
  destination?: string;
  travelDates?: string;
  budget?: string;
  travellers?: number;
  vehicle?: string;
  hotel?: string;
  specialRequests?: string;
  
  // Operations & SLA
  attempts: number;
  slaMinutesLeft: number;
  slaLastCheckedAt: Date;
  atRisk?: string;
  nextFollowUp?: string;
  objection?: string;
  lostReason?: string;
  
  // Arrays
  timeline: Array<{
    time: string;
    label: string;
    by?: string;
    isMilestone?: boolean;
  }>;
  quotes: Array<any>; // Mixed array representing Quote[]
  
  created_at: Date;
  updated_at: Date;
}

const TimelineSchema = new Schema({
  time: { type: String, required: true },
  label: { type: String, required: true },
  by: { type: String, default: "System" },
  isMilestone: { type: Boolean, default: false }
}, { _id: false });

const LeadSchema = new Schema<ILead>(
  {
    lead_id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String },
    source: { type: String, required: true },
    assignee: { type: String, default: "Unassigned", index: true },
    assignedBy: { type: String },
    status: { type: String, required: true, index: true },
    
    destination: { type: String },
    travelDates: { type: String },
    budget: { type: String },
    travellers: { type: Number },
    vehicle: { type: String },
    hotel: { type: String },
    specialRequests: { type: String },
    
    attempts: { type: Number, default: 0 },
    slaMinutesLeft: { type: Number, default: 10 },
    slaLastCheckedAt: { type: Date, default: Date.now },
    atRisk: { type: String },
    nextFollowUp: { type: String },
    objection: { type: String },
    lostReason: { type: String },
    
    timeline: [TimelineSchema],
    // @ts-ignore - Mongoose typings for Mixed arrays are overly strict
    quotes: { type: [Schema.Types.Mixed], default: [] } // Mixed allows massive nested Quote objects
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

// Optimize search queries
LeadSchema.index({ lead_id: "text", name: "text", phone: "text" });

export const Lead: Model<ILead> = mongoose.models.Lead || mongoose.model<ILead>("Lead", LeadSchema);
