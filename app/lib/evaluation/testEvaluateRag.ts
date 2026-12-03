import dotenv from "dotenv";
import { ragEvaluationDataset } from "./ragDataset";

dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

const testCase = ragEvaluationDataset[0];

const userId = "cmwmmv5q9000028vaf8pbkefv";

async function main() {
  const { evaluateRag } = await import("./evaluateRag");

  const result = await evaluateRag({
    question: testCase.question,
    userId,
    relevantChunkIds: testCase.relevantChunkIds,
  });

  console.log("Complete RAG evaluation:", result);
}

main().catch(console.error);