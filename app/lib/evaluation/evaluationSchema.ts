import { z } from "zod";

export const evaluationSchema = z.object({
  correctness: z.number().min(1).max(5),
  relevance: z.number().min(1).max(5),
  completeness: z.number().min(1).max(5),
  faithfulness: z.number().min(1).max(5),
  reason: z.string(),
});
