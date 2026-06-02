import mongoose, { Schema, Document, Model } from "mongoose";

// Schema for generic CMS Data (Hotels, Transports, etc.)
export interface ICmsRecord extends Document {
  collectionName: string; // e.g., 'hotels', 'transports'
  record_id: string; // e.g., 'H-1'
  data: any; // The flexible JSON payload
  created_at: Date;
  updated_at: Date;
}

const CmsRecordSchema = new Schema<ICmsRecord>(
  {
    collectionName: { type: String, required: true, index: true },
    record_id: { type: String, required: true, unique: true },
    data: { type: Schema.Types.Mixed, required: true }
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

// Schema for CRM Assets (Message Templates, Stored Files)
export interface ICrmAsset extends Document {
  assetType: "MessageTemplate" | "StoredFile";
  asset_id: string;
  data: any;
  created_at: Date;
  updated_at: Date;
}

const CrmAssetSchema = new Schema<ICrmAsset>(
  {
    assetType: { type: String, enum: ["MessageTemplate", "StoredFile"], required: true, index: true },
    asset_id: { type: String, required: true, unique: true },
    data: { type: Schema.Types.Mixed, required: true }
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

export const CmsRecord: Model<ICmsRecord> = mongoose.models.CmsRecord || mongoose.model<ICmsRecord>("CmsRecord", CmsRecordSchema);
export const CrmAsset: Model<ICrmAsset> = mongoose.models.CrmAsset || mongoose.model<ICrmAsset>("CrmAsset", CrmAssetSchema);
