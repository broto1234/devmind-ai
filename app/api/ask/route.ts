import { GoogleGenAI } from "@google/genai";
import { searchChunks } from "@/app/lib/embeddings/searchChunks";
import { getCurrentUser } from "@/app/lib/auth/session";
import { askSchema } from "@/app/lib/embeddings/askSchema";
import { startTimer } from "@/app/lib/observability/timing";
import { retry } from "@/app/lib/ai/retry";
import { calculateCost } from "@/app/lib/ai/calculateCost";
import { connectRedis } from "@/app/lib/redis";
import { cacheAnswer, getCachedAnswer, createAnswerCacheKey,} from "@/app/lib/cache/answerCache";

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

    const cacheKey = createAnswerCacheKey(
      user.id,
      query,
      context,
    );

    const cachedAnswer = await getCachedAnswer(cacheKey);

    if (!cachedAnswer) {
      console.info("[OBSERVABILITY] /api/ask", {
        totalDuration: requestTimer.elapsed(),
        retrievedChunks: results.length,
        status: "cache_miss",
      });
    }

    await connectRedis();

    if (cachedAnswer) {
      console.info("[OBSERVABILITY] /api/ask", {
        totalDuration: requestTimer.elapsed(),
        retrievedChunks: results.length,
        status: "cache_hit",
      });

      return Response.json({
        answer: cachedAnswer,
      });
    }
    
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

    const response = await retry(() =>
      ai.interactions.create({
        model: "gemini-3.6-flash",
        input: prompt,
      }),
    );

    console.log("Token usage:", response.usage);

    const geminiDuration = geminiTimer.elapsed();

    if (response.output_text) {
      await cacheAnswer(cacheKey, response.output_text);
    }

    const cost = calculateCost({
      inputTokens: response.usage?.total_input_tokens ?? 0,
      outputTokens: response.usage?.total_output_tokens ?? 0,
      inputPricePerMillion: 0.1,
      outputPricePerMillion: 0.4,
    });

    const totalDuration = requestTimer.elapsed();

    // Success log
    console.info("[OBSERVABILITY] /api/ask", {
      totalDuration,
      retrievalDuration,
      geminiDuration,
      retrievedChunks: results.length,
      inputTokens: response.usage?.total_input_tokens ?? 0,
      outputTokens: response.usage?.total_output_tokens ?? 0,
      totalTokens: response.usage?.total_tokens ?? 0,
      inputCost: cost.inputCost,
      outputCost: cost.outputCost,
      totalCost: cost.totalCost,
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