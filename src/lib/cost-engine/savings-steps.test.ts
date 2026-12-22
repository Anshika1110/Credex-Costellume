import { describe, expect, it } from "vitest";
import { calculateSavingsSteps } from "./savings-steps";
import { optimiseWorkloads } from "./optimizer";

describe("savings step explorer", () => {
  it("shows each step against the cost left by the previous step", () => {
    const steps = calculateSavingsSteps(784, {
      downgrade: 772.4, routing: 1.16, caching: 4.2, batch: 0, committed: 1.25,
    });
    expect(steps.map((step) => step.key)).toEqual(["downgrade", "routing", "caching", "batch", "committed"]);
    expect(steps[0].before).toBe(784);
    expect(steps[0].after).toBeCloseTo(11.6);
    expect(steps[1].before).toBeCloseTo(11.6);
    expect(steps[1].after).toBeCloseTo(10.44);
    expect(steps[3].before).toBeCloseTo(steps[3].after);
    expect(steps[4].after).toBeCloseTo(4.99);
    expect(steps[4].remainingPercent).toBeCloseTo(4.99 / 784 * 100);
  });

  it("handles zero-cost estimates without dividing by zero", () => {
    const steps = calculateSavingsSteps(0, { downgrade: 0, routing: 0, caching: 0, batch: 0, committed: 0 });
    expect(steps.every((step) => step.before === 0 && step.after === 0 && step.remainingPercent === 0)).toBe(true);
  });

  it("ends at the optimizer's monthly cost", () => {
    const report = optimiseWorkloads([{
      provider: "openai", model: "gpt-6.3-astra", requests: 10_000,
      inputTokens: 1000, outputTokens: 300, task: "chat", quality: "good-enough",
      repeatedPrefixPercent: 60, batchPercent: 50,
    }]);
    const steps = calculateSavingsSteps(report.currentCost, report.savings);
    expect(steps.at(-1)?.after).toBeCloseTo(report.optimisedCost);
  });
});
