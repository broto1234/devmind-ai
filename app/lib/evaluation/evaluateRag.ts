import { GoogleGenAI } from "@google/genai";
import { searchChunks } from "@/app/lib/embeddings/searchChunks";
import { evaluateRetrieval } from "./ragDataset";
import { judgeAnswer } from "./judgeAnswer";
import { detectHallucinations } from "./detectHallucinations";
import { retry } from "../ai/retry";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

type EvaluateRagInput = {
  question: string;
  userId: string;
  relevantChunkIds: string[];
};

export async function evaluateRag({
  question,
  userId,
  relevantChunkIds,
}: EvaluateRagInput) {

  // Retrieve the chunks
  const results = await searchChunks(question, userId);

  // If retrieval finds no chunks
  if (results.length === 0) {
    return {
      question,
      retrievedChunkIds: [],
      retrievalEvaluation: evaluateRetrieval(
        [],
        relevantChunkIds,
      ),
      referenceContext: "",
      actualAnswer: "I don't have enough information to answer that.",
      generationEvaluation: null,
      hallucinationEvaluation: null,
    };
  }

  //Evaluate retrieval quality
  const retrievedChunkIds = results.map(
    (result) => result.id,
  );

  const retrievalEvaluation = evaluateRetrieval(
    retrievedChunkIds,
    relevantChunkIds,
  );

  // Build the reference context
  const referenceContext = results
    .map((result) => result.content)
    .join("\n\n");

  ////----- Prepare Gemini - Generate the RAG answer -----
  // build the prompt
  const prompt = `
  You are a helpful assistant answering questions using a provided context.

  Rules:
  - Answer only using information from the context.
  - Do not use outside knowledge.
  - Do not make up or guess information.
  - If the context does not contain enough information, say:
    "I don't have enough information to answer that."

  Context:
  ${referenceContext}

  Question:
  ${question}
  `;

  // Call Gemini API
  // Generate the actual RAG answer-Gemini generating an answer from the retrieved context.
  const response = await retry(() =>
    ai.interactions.create({
      model: "gemini-3.6-flash",
      input: prompt,
    })
  );

  // Extract the generated answer - the actual answer from Gemini
  if (!response.output_text) {
    throw new Error("Gemini returned no answer");
  }

  const actualAnswer = response.output_text;

  // Evaluate the generated answer
  const generationEvaluation = await judgeAnswer({
    question,
    referenceContext,
    actualAnswer,
  });

  // Detect hallucinations in the generated answer
  const hallucinationEvaluation = await detectHallucinations({
    context: referenceContext,
    answer: actualAnswer,
  });

  // Return the evaluation results
  return {
    question,
    retrievedChunkIds,
    retrievalEvaluation,
    referenceContext,
    actualAnswer,
    generationEvaluation,
    hallucinationEvaluation,
  };
}
