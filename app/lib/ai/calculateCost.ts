type CalculateCostInput = {
  inputTokens: number;
  outputTokens: number;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
};

export function calculateCost({
  inputTokens,
  outputTokens,
  inputPricePerMillion,
  outputPricePerMillion,
}: CalculateCostInput) {

  if (inputTokens < 0 || outputTokens < 0) {
    throw new Error("Token counts cannot be negative");
  }

  if (inputPricePerMillion < 0 || outputPricePerMillion < 0) {
    throw new Error("Token prices cannot be negative");
  }

  const inputCost =
    (inputTokens * inputPricePerMillion) / 1_000_000;

  const outputCost =
    (outputTokens * outputPricePerMillion) / 1_000_000;

  const totalCost = inputCost + outputCost;

  return {
    inputCost: Number(inputCost.toFixed(10)),
    outputCost: Number(outputCost.toFixed(10)),
    totalCost: Number(totalCost.toFixed(10)),
  };
}