import { z } from "zod";

export const attemptTestSchema = z.object({
  answers: z.array(z.number().int().min(0)),
});

export const submitTaskSchema = z.object({
  answer: z.record(z.string(), z.unknown()),
});
