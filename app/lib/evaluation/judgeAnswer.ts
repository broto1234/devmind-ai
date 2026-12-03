import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { evaluationSchema } from "@/app/lib/evaluation/evaluationSchema";
import { retry } from "../ai/retry";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

type JudgeAnswerInput = {
  question: string;
  referenceContext: string;
  actualAnswer: string;
};

export async function judgeAnswer({
  question,
  referenceContext,
  actualAnswer,
}: JudgeAnswerInput) {
  const prompt = `
  You are an AI answer evaluator.

  Evaluate the actual answer using the question and reference context.

  Question:
  ${question}

  Reference context:
  ${referenceContext}

  Actual answer:
  ${actualAnswer}

  Evaluate these criteria:
  1. Correctness: Is the answer factually correct?
  2. Relevance: Does it answer the question?
  3. Completeness: Does it include the necessary information?
  4. Faithfulness: Is it supported by the reference context?

  Give each criterion a score from 1 to 5.
  Provide a short explanation in the reason field.

  Do not reward answers that contradict the reference context.
  `;

  const response = await retry(() =>
    ai.interactions.create({
      model: "gemini-3.6-flash",
      input: prompt,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: z.toJSONSchema(evaluationSchema),
      },
    })
  );

  if (!response.output_text) {
    throw new Error("Gemini returned no evaluation");
  }

  const data = JSON.parse(response.output_text);

  const validatedEvaluation = evaluationSchema.parse(data);

  return validatedEvaluation;
}

export function calculateAverageScore(
  evaluation: z.infer<typeof evaluationSchema>,
) {
  const total =
    evaluation.correctness +
    evaluation.relevance +
    evaluation.completeness +
    evaluation.faithfulness;

  return total / 4;
}