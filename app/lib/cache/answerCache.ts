import { redis } from "@/app/lib/redis";
import { createHash } from "node:crypto";

export async function cacheAnswer(
  key: string,
  answer: string,
) {
  await redis.set(key, answer, {
    EX: 3600,
  });
}

export async function getCachedAnswer(key: string) {
  const answer = await redis.get(key);

  if (!answer) {
    return null;
  }

  return answer;
}

export function createAnswerCacheKey(
  userId: string,
  question: string,
  context: string,
) {
  const normalizedInput = `${question.trim().toLowerCase()}:${context}`;

  const hash = createHash("sha256")
    .update(normalizedInput)
    .digest("hex");

  return `answer:${userId}:${hash}`;
}