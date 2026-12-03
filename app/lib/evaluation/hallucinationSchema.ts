import { z } from "zod";

export const claimSchema = z.object({
  claim: z.string(),
  supported: z.boolean(),
  explanation: z.string(),
});

export const hallucinationSchema = z.object({
    claims: z.array(claimSchema),
});