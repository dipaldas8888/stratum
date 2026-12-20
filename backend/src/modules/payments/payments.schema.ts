import { z } from "zod";

export const requestPayoutSchema = z.object({
  amount: z.number().positive(),
  method: z.string().min(2).max(100).optional(),
});
