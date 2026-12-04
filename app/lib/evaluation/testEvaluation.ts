import {
  evaluationDataset,
} from "./dataset";

import {
  evaluateAnswer,
} from "./evaluateAnswer";

let passedTests = 0;
let failedTests = 0;

for (const test of evaluationDataset) {
  console.log(`Running test: ${test.id}`);

  const actualAnswer =
    test.id === "test-001"
      ? "DevMind AI uses PostgreSQL for persistent storage."
      : "Redis handles temporary rate-limiting counters.";

  const result = evaluateAnswer(test.id, actualAnswer);

  if (result.missingKeywords.length > 0) {
    console.log(`Missing keywords: ${result.missingKeywords.join(", ")}`);
  }

  if (result.passed) {
    passedTests++;
    console.log("✅ PASS");
  } else {
    failedTests++;
    console.log("❌ FAIL");
  }
}

console.log("\n===== TEST SUMMARY =====");
console.log(`Total tests: ${evaluationDataset.length}`);
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${failedTests}`);

if (failedTests > 0) {
  process.exitCode = 1;
}