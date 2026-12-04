import {
  evaluationDataset,
  containsKeyword,
  type EvaluationResult,
} from "./dataset";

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

  const missingKeywords = test.requiredKeywords.filter(
    (keyword) => !containsKeyword(actualAnswer, keyword),
  );

  const hasAllRequiredKeywords = missingKeywords.length === 0;

  const hasForbiddenPhrase = test.forbiddenPhrases.some(
    (phrase) => containsKeyword(actualAnswer, phrase),
  );

  const passed = hasAllRequiredKeywords && !hasForbiddenPhrase;

  return {
    testId,
    requiredKeywords: test.requiredKeywords,
    missingKeywords,
    actualAnswer,
    passed,
  };
}
