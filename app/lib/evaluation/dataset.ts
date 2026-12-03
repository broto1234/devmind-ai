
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
  actualAnswer: string;
  passed: boolean;
};


export function containsKeyword(
  answer: string,
  keyword: string,
): boolean {
  return answer.toLowerCase().includes(keyword.toLowerCase());
}

export function evaluateAnswer(
  testId: string,
  actualAnswer: string,
): EvaluationResult {
  const test = evaluationDataset.find(
    (item) => item.id === testId,
  );

  if (!test) {
    throw new Error(`Test case not found: ${testId}`);
  }

  const hasAllRequiredKeywords = test.requiredKeywords.every(
    (keyword) => containsKeyword(actualAnswer, keyword),
  );

  const hasForbiddenPhrase = test.forbiddenPhrases.some(
    (phrase) => containsKeyword(actualAnswer, phrase),
  );

  const passed = hasAllRequiredKeywords && !hasForbiddenPhrase;

  return {
    testId,
    requiredKeywords: test.requiredKeywords,
    actualAnswer,
    passed,
  };
}

const result1 = evaluateAnswer(
  "test-001",
  "DevMind AI uses PostgreSQL for persistent storage.",
);

const result2 = evaluateAnswer(
  "test-002",
  "Redis handles temporary rate-limiting counters.",
);

const result3 = evaluateAnswer(
  "test-002",
  "Redis is NOT used for temporary rate-limiting counters.",
);

console.log(result3);

console.log(result1);
console.log(result2);