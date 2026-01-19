import mongoose, { Schema, Model } from "mongoose";

export interface AccessRequestType {
  name: string;
  email: string;
  walletAddress: string;
  status: "pending" | "approved" | "rejected";
  createdAt?: Date;
  updatedAt?: Date;
}

const AccessRequestSchema = new Schema<AccessRequestType>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    walletAddress: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

const AccessRequest: Model<AccessRequestType> =
  mongoose.models.AccessRequest ||
  mongoose.model<AccessRequestType>("AccessRequest", AccessRequestSchema);

export default AccessRequest;