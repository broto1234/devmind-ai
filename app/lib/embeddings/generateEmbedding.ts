import { GoogleGenAI } from "@google/genai";
import { redis, connectRedis } from "@/app/lib/redis";
import { createHash } from "node:crypto";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

function createEmbeddingCacheKey(text: string) {
  const hash = createHash("sha256")
    .update(text.trim().toLowerCase())
    .digest("hex");

  return `embedding:${hash}`;
}

export async function generateEmbedding(text: string) {
  const cacheKey = createEmbeddingCacheKey(text);

  await connectRedis();

  const cachedEmbedding = await redis.get(cacheKey);

  if (cachedEmbedding) {
    console.info("[CACHE] Embedding cache hit");
    return JSON.parse(cachedEmbedding) as number[];
  }
console.info("[CACHE] Embedding cache miss");
  const response = await ai.models.embedContent({
    model: "gemini-embedding-2",
    contents: text,
  });

  const embedding = response.embeddings?.[0]?.values;

  if (!embedding) {
    throw new Error("Gemini returned no embedding");
  }

  await redis.set(cacheKey, JSON.stringify(embedding), {
    EX: 3600,
  });

  return embedding;
}