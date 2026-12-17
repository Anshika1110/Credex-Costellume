export type MonthlyCostInput = {
  requests: number;
  inputTokens: number;
  outputTokens: number;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
};

export function calculateMonthlyCost(input: MonthlyCostInput): number {
  const values = [
    input.requests,
    input.inputTokens,
    input.outputTokens,
    input.inputPricePerMillion,
    input.outputPricePerMillion,
  ];

  if (
    !Number.isSafeInteger(input.requests) ||
    values.some((value) => !Number.isFinite(value) || value < 0)
  ) {
    throw new RangeError("Cost inputs must be finite and non-negative.");
  }

  const inputCost =
    (input.inputTokens * input.inputPricePerMillion) / 1_000_000;
  const outputCost =
    (input.outputTokens * input.outputPricePerMillion) / 1_000_000;

  const cost = input.requests * (inputCost + outputCost);

  if (!Number.isFinite(cost)) {
    throw new RangeError("Calculated cost exceeds the supported range.");
  }

  return cost;
}