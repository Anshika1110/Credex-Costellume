import { describe, expect, it } from "vitest";
import { calculateMonthlyCost } from "./monthly-cost";

const workload = {
  requests: 100_000,
  inputTokens: 1_000,
  outputTokens: 500,
  inputPricePerMillion: 2,
  outputPricePerMillion: 8,
};

describe("calculateMonthlyCost", () => {
  it("calculates monthly input and output costs", () => {
    expect(calculateMonthlyCost(workload)).toBe(600);
  });

  it("returns zero for zero requests", () => {
    expect(calculateMonthlyCost({ ...workload, requests: 0 })).toBe(0);
  });

  it("returns zero for free pricing", () => {
    expect(
      calculateMonthlyCost({
        ...workload,
        inputPricePerMillion: 0,
        outputPricePerMillion: 0,
      }),
    ).toBe(0);
  });

  it("rejects negative token counts", () => {
    expect(() =>
      calculateMonthlyCost({ ...workload, inputTokens: -1 }),
    ).toThrow(RangeError);
  });

  it("rejects non-finite prices", () => {
    expect(() =>
      calculateMonthlyCost({ ...workload, inputPricePerMillion: Infinity }),
    ).toThrow(RangeError);
  });
});