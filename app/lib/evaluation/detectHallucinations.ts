import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { hallucinationSchema } from "./hallucinationSchema";
import { retry } from "../ai/retry";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

type DetectHallucinationsInput = {
  context: string;
  answer: string;
};

export async function detectHallucinations({
  context,
  answer,
}: DetectHallucinationsInput) {

  const prompt = `
  You are an AI hallucination evaluator.

  Your task is to identify individual factual claims in the answer
  and determine whether each claim is supported by the provided context.

  Rules:
  - Break the answer into individual factual claims.
  - Compare each claim against the context.
  - Mark supported as true only when the context supports the claim.
  - Mark supported as false when the context does not support the claim.
  - Do not use outside knowledge.
  - Do not assume that a claim is true just because it sounds plausible.
  - Provide a short explanation for each claim.

  Context:
  ${context}

  Answer:
  ${answer}
  `;

  const response = await retry(() =>
    ai.interactions.create({
      model: "gemini-3.6-flash",
      input: prompt,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: z.toJSONSchema(hallucinationSchema),
      },
    })
  );

  if (!response.output_text) {
    throw new Error("Gemini returned no hallucination evaluation");
  }

  const data = JSON.parse(response.output_text);

  const validatedResult = hallucinationSchema.parse(data);

  return validatedResult;
}