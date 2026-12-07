import { calculateCost } from "./calculateCost";

const result = calculateCost({
  inputTokens: 116,
  outputTokens: 12,
  inputPricePerMillion: 0.1,
  outputPricePerMillion: 0.4,
});

console.log("Cost calculation:", result);