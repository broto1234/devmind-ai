import { GoogleGenAI } from "@google/genai";
import { searchChunks } from "@/app/lib/embeddings/searchChunks";
import { getCurrentUser } from "@/app/lib/auth/session";
import { askSchema } from "@/app/lib/embeddings/askSchema";
import { startTimer } from "@/app/lib/observability/timing";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(request: Request) {

  const requestTimer = startTimer();
  const user = await getCurrentUser();

  if (!user) {
    return Response.json(
      { error: "Not authenticated" },
      { status: 401 },
    );
  }
  
  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const result = askSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      { error: "Invalid request data" },
      { status: 400 },
    );
  }

  const { query } = result.data;

  try {
    
    const retrievalTimer = startTimer();

    const results = await searchChunks(query, user.id);

    const retrievalDuration = retrievalTimer.elapsed();

    if (results.length === 0) {
      console.info("[OBSERVABILITY] /api/ask", {
        totalDuration: requestTimer.elapsed(),
        retrievalDuration,
        retrievedChunks: 0,
        status: "no_results",
      });

      return Response.json({
        answer: "I don't have enough information to answer that.",
      });
    }

    const context = results
      .map((result) => result.content)
      .join("\n\n");

    const prompt = `
    You are a helpful assistant answering questions using a provided context.

    Rules:
    - Answer only using information from the context.
    - Do not use outside knowledge.
    - Do not make up or guess information.
    - If the context does not contain enough information to answer the question, say:
      "I don't have enough information to answer that."

    Context:
    ${context}

    Question:
    ${query}
    `;

    const geminiTimer = startTimer();

    const response = await ai.interactions.create({
      model: "gemini-3.6-flash",
      input: prompt,
    });

    const geminiDuration = geminiTimer.elapsed();

    const totalDuration = requestTimer.elapsed();

    console.info("[OBSERVABILITY] /api/ask", {
      totalDuration,
      retrievalDuration,
      geminiDuration,
      retrievedChunks: results.length,
      status: "success",
    });

    return Response.json({
      answer: response.output_text,
    });
  } catch (error) {
    console.error("[OBSERVABILITY] /api/ask failed", {
      totalDuration: requestTimer.elapsed(),
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error",
    });

    return Response.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}