import { z } from "zod";

export const createInquirySchema = z.object({
  contactName: z.string().min(2).max(100),
  contactEmail: z.string().email(),
  companyName: z.string().min(2).max(150),
  type: z.enum([
    "custom_data_collection",
    "annotation_project",
    "dataset_purchase",
    "partnership",
  ]),
  message: z.string().min(10).max(5000),
  budget: z.string().max(100).optional(),
});
