import { z } from "zod";

export const updateUserStatusSchema = z.object({
  status: z.enum(["pending", "active", "suspended"]),
});

export const createProjectSchema = z.object({
  title: z.string().min(3).max(200),
  instructions: z.string().min(5),
  dataType: z.enum([
    "text_classification",
    "image_labeling",
    "transcription",
    "ranking",
    "evaluation",
  ]),
  payModel: z.enum(["per_task", "hourly", "fixed"]).default("per_task"),
  rate: z.number().min(0),
  requiredSkills: z.array(z.string()).default([]),
  requiresQualification: z.boolean().default(false),
});

export const bulkTasksSchema = z.object({
  projectId: z.string().min(1),
  tasks: z.array(
    z.object({
      payload: z.record(z.string(), z.unknown()),
      isGoldStandard: z.boolean().optional(),
      goldAnswer: z.record(z.string(), z.unknown()).optional(),
    })
  ),
});

export const createDatasetSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10),
  category: z.string().min(2),
  format: z.string().min(2),
  size: z.string().min(1),
  license: z.string().min(2),
  provenance: z.string().min(2),
  price: z.number().min(0),
  sampleKey: z.string().optional(),
  fileKey: z.string().optional(),
});

export const createQuoteSchema = z.object({
  amount: z.number().positive(),
  terms: z.string().min(5),
  validUntil: z.string().min(1),
});

export const reviewSubmissionSchema = z.object({
  submissionId: z.string().min(1),
  score: z.number().min(0).max(100),
  feedback: z.string().optional(),
  decision: z.enum(["approved", "rejected"]),
});
