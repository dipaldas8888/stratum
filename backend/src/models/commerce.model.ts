import mongoose, { type Types } from "mongoose";

export interface IInquiry {
  companyId?: Types.ObjectId | null;
  contactName: string;
  contactEmail: string;
  companyName: string;
  type: "custom_data_collection" | "annotation_project" | "dataset_purchase" | "partnership";
  message: string;
  budget?: string;
  status: "new" | "in_discussion" | "quoted" | "won" | "lost";
}

const inquirySchema = new mongoose.Schema<IInquiry>(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    contactName: { type: String, required: true, trim: true },
    contactEmail: { type: String, required: true, lowercase: true, trim: true },
    companyName: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["custom_data_collection", "annotation_project", "dataset_purchase", "partnership"],
      required: true,
    },
    message: { type: String, required: true },
    budget: { type: String, default: "" },
    status: {
      type: String,
      enum: ["new", "in_discussion", "quoted", "won", "lost"],
      default: "new",
    },
  },
  { timestamps: true }
);

export const Inquiry = mongoose.model<IInquiry>("Inquiry", inquirySchema);

export interface IQuote {
  inquiryId: Types.ObjectId;
  companyId?: Types.ObjectId | null;
  amount: number;
  terms: string;
  validUntil: Date;
  status: "sent" | "accepted" | "declined" | "expired";
}

const quoteSchema = new mongoose.Schema<IQuote>(
  {
    inquiryId: { type: mongoose.Schema.Types.ObjectId, ref: "Inquiry", required: true, index: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    amount: { type: Number, required: true, min: 0 },
    terms: { type: String, required: true },
    validUntil: { type: Date, required: true },
    status: {
      type: String,
      enum: ["sent", "accepted", "declined", "expired"],
      default: "sent",
    },
  },
  { timestamps: true }
);

export const Quote = mongoose.model<IQuote>("Quote", quoteSchema);

export interface IOrder {
  companyId: Types.ObjectId;
  quoteId?: Types.ObjectId | null;
  datasetId?: Types.ObjectId | null;
  amount: number;
  status: "pending_payment" | "paid" | "in_progress" | "delivered" | "approved";
  downloadUrl?: string;
}

const orderSchema = new mongoose.Schema<IOrder>(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    quoteId: { type: mongoose.Schema.Types.ObjectId, ref: "Quote", default: null },
    datasetId: { type: mongoose.Schema.Types.ObjectId, ref: "Dataset", default: null },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending_payment", "paid", "in_progress", "delivered", "approved"],
      default: "pending_payment",
    },
    downloadUrl: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Order = mongoose.model<IOrder>("Order", orderSchema);
