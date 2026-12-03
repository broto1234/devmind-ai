import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function main() {
  const { judgeAnswer, calculateAverageScore } = await import("./judgeAnswer");

  const result = await judgeAnswer({
    question: "What database does DevMind AI use?",
    referenceContext: "DevMind AI uses PostgreSQL.",
    // actualAnswer: "DevMind AI uses PostgreSQL.",
    actualAnswer: "DevMind AI uses MongoDB.",
  });
  const averageScore = calculateAverageScore(result);

  console.log("Evaluation result:", result);
  console.log("Average score:", averageScore);
}

main().catch(console.error);