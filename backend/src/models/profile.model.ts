import mongoose, { type Types } from "mongoose";

export interface IFreelancerProfile {
  userId: Types.ObjectId;
  fullName: string;
  country: string;
  languages: string[];
  skills: string[];
  experience?: string;
  bio?: string;
  portfolioUrl?: string;
  payoutMethod?: string;
  score: number;
}

const freelancerProfileSchema = new mongoose.Schema<IFreelancerProfile>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    fullName: { type: String, required: true, trim: true },
    country: { type: String, default: "", trim: true },
    languages: { type: [String], default: [] },
    skills: { type: [String], default: [] },
    experience: { type: String, default: "" },
    bio: { type: String, default: "" },
    portfolioUrl: { type: String, default: "" },
    payoutMethod: { type: String, default: "" },
    score: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const FreelancerProfile = mongoose.model<IFreelancerProfile>(
  "FreelancerProfile",
  freelancerProfileSchema
);

export interface IVendorProfile {
  userId: Types.ObjectId;
  companyName: string;
  registrationNo: string;
  teamSize: number;
  country: string;
}

const vendorProfileSchema = new mongoose.Schema<IVendorProfile>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    companyName: { type: String, required: true, trim: true },
    registrationNo: { type: String, default: "", trim: true },
    teamSize: { type: Number, default: 1, min: 1 },
    country: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

export const VendorProfile = mongoose.model<IVendorProfile>(
  "VendorProfile",
  vendorProfileSchema
);

export interface IVendorMember {
  vendorId: Types.ObjectId;
  freelancerId?: Types.ObjectId;
  inviteEmail: string;
  status: "invited" | "active" | "removed";
}

const vendorMemberSchema = new mongoose.Schema<IVendorMember>(
  {
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    freelancerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    inviteEmail: { type: String, required: true, lowercase: true, trim: true },
    status: { type: String, enum: ["invited", "active", "removed"], default: "invited" },
  },
  { timestamps: true }
);

export const VendorMember = mongoose.model<IVendorMember>("VendorMember", vendorMemberSchema);

export interface ICompanyProfile {
  userId: Types.ObjectId;
  companyName: string;
  industry: string;
  website?: string;
  contactPerson: string;
}

const companyProfileSchema = new mongoose.Schema<ICompanyProfile>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    companyName: { type: String, required: true, trim: true },
    industry: { type: String, default: "", trim: true },
    website: { type: String, default: "", trim: true },
    contactPerson: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

export const CompanyProfile = mongoose.model<ICompanyProfile>(
  "CompanyProfile",
  companyProfileSchema
);

export interface IVerificationDocument {
  userId: Types.ObjectId;
  type: "national_id" | "passport" | "business_registration" | "other";
  fileKey: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
}

const verificationDocumentSchema = new mongoose.Schema<IVerificationDocument>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["national_id", "passport", "business_registration", "other"],
      required: true,
    },
    fileKey: { type: String, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    rejectionReason: { type: String, default: "" },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const VerificationDocument = mongoose.model<IVerificationDocument>(
  "VerificationDocument",
  verificationDocumentSchema
);
