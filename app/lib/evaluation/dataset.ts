export const evaluationDataset = [
  {
    id: "test-001",
    question: "Which database does DevMind AI use for persistent storage?",
    context:
      "DevMind AI uses TypeScript, Next.js, PostgreSQL and Redis. PostgreSQL stores persistent data, while Redis handles temporary caching.",
    requiredKeywords: ["PostgreSQL"],
    forbiddenPhrases: [],
  },
  {
    id: "test-002",
    question: "What is Redis used for in DevMind AI?",
    context:
      "DevMind AI uses PostgreSQL for persistent data storage and Redis for temporary rate-limiting counters.",
    requiredKeywords: [
      "Redis",
      "temporary",
      "rate-limiting",
      "counters",
    ],
    forbiddenPhrases: ["not used"],
  },
];

export type EvaluationResult = {
  testId: string;
  requiredKeywords: string[];
  missingKeywords: string[];
  actualAnswer: string;
  passed: boolean;
};


export function containsKeyword(
  answer: string,
  keyword: string,
): boolean {
  return answer.toLowerCase().includes(keyword.toLowerCase());
}