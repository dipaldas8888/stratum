import mongoose, { type Types } from "mongoose";

export interface IWallet {
  userId: Types.ObjectId;
  pendingBalance: number;
  approvedBalance: number;
  paidBalance: number;
}

const walletSchema = new mongoose.Schema<IWallet>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    pendingBalance: { type: Number, default: 0, min: 0 },
    approvedBalance: { type: Number, default: 0, min: 0 },
    paidBalance: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export const Wallet = mongoose.model<IWallet>("Wallet", walletSchema);

export interface ILedgerEntry {
  userId: Types.ObjectId;
  type: "earning" | "fee" | "payout" | "adjustment";
  amount: number;
  refType: string;
  refId: string;
  note?: string;
  createdAt: Date;
}

const ledgerEntrySchema = new mongoose.Schema<ILedgerEntry>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["earning", "fee", "payout", "adjustment"],
      required: true,
    },
    amount: { type: Number, required: true },
    refType: { type: String, required: true },
    refId: { type: String, required: true },
    note: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const LedgerEntry = mongoose.model<ILedgerEntry>("LedgerEntry", ledgerEntrySchema);

export interface IPayout {
  userId: Types.ObjectId;
  amount: number;
  method: string;
  status: "requested" | "approved" | "paid" | "rejected";
  processedAt?: Date | null;
}

const payoutSchema = new mongoose.Schema<IPayout>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true, min: 1 },
    method: { type: String, default: "manual_bank_transfer" },
    status: {
      type: String,
      enum: ["requested", "approved", "paid", "rejected"],
      default: "requested",
    },
    processedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Payout = mongoose.model<IPayout>("Payout", payoutSchema);
