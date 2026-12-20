import { z } from "zod";

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(100).optional(),
  country: z.string().max(100).optional(),
  languages: z.array(z.string()).optional(),
  skills: z.array(z.string()).optional(),
  experience: z.string().max(2000).optional(),
  bio: z.string().max(2000).optional(),
  portfolioUrl: z.string().max(500).optional(),
  payoutMethod: z.string().max(200).optional(),
  companyName: z.string().min(2).max(150).optional(),
  registrationNo: z.string().max(100).optional(),
  teamSize: z.number().int().min(1).optional(),
  industry: z.string().max(100).optional(),
  website: z.string().max(500).optional(),
  contactPerson: z.string().max(100).optional(),
});

export const uploadDocumentSchema = z.object({
  type: z.enum(["national_id", "passport", "business_registration", "other"]),
  fileKey: z.string().min(1).max(500),
});
