import dotenv from "dotenv";
import { ragEvaluationDataset, evaluateRetrieval } from "./ragDataset";

dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

const testCase = ragEvaluationDataset[0];

const userId = "cmwmmv5q9000028vaf8pbkefv";

async function main() {
  const { searchChunks } = await import(
    "@/app/lib/embeddings/searchChunks"
  );

  const results = await searchChunks(
    testCase.question,
    userId,
  );

  const retrievedChunkIds = results.map(
    (result) => result.id,
  );

  const evaluation = evaluateRetrieval(
    retrievedChunkIds,
    testCase.relevantChunkIds,
  );

  console.log("Retrieval evaluation:", evaluation);

  console.log("Retrieved chunk IDs:", retrievedChunkIds);

  console.log("Retrieved chunks:", results);
}

main().catch(console.error);