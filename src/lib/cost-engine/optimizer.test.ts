import { describe, expect, it } from "vitest";
import type { ModelPricing } from "../../data/model-pricing";
import type { Workload } from "../validation/workload";
import { levers, optimiseLine, optimiseWorkloads } from "./optimizer";

function model(id: string, size: ModelPricing["size"], input: number): ModelPricing {
  const rates = {
    input, output: input * 2, cacheRead: input * 0.1, cacheWrite30m: input * 1.25,
  };
  return {
    id, label: id, provider: "openai", size,
    standard: { short: rates },
    batch: { short: {
      input: rates.input / 2, output: rates.output / 2,
      cacheRead: rates.cacheRead / 2, cacheWrite30m: rates.cacheWrite30m / 2,
    } },
    sourceUrl: "https://example.com/pricing", checkedOn: "2026-12-18",
  };
}

const flagship = model("large", "flagship", 10);
const mid = model("mid", "mid", 5);
const small = model("small", "small", 1);
const catalogue = [flagship, mid, small];
const line: Workload = {
  provider: "openai", model: "large", requests: 1000,
  inputTokens: 1000, outputTokens: 1000,
  task: "chat", quality: "good-enough",
  repeatedPrefixPercent: 50, batchPercent: 100,
};

describe("deterministic optimizer", () => {
  it("applies each lever to the remaining cost without double counting", () => {
    const result = optimiseLine(line, catalogue);
    expect(result.currentCost).toBeCloseTo(30);
    expect(result.recommendedModel).toBe("mid");
    expect(result.routedModel).toBe("small");
    expect(result.savings.downgrade).toBeCloseTo(15);
    expect(result.savings.routing).toBeCloseTo(2.4);
    expect(result.savings.caching).toBeCloseTo(1.6485);
    expect(result.savings.batch).toBeCloseTo(5.47575);
    expect(result.savings.committed).toBeCloseTo(1.09515);
    expect(result.optimisedCost).toBeCloseTo(4.3806);
    const sum = levers.reduce((total, lever) => total + result.savings[lever], 0);
    expect(sum).toBeCloseTo(result.currentCost - result.optimisedCost);
  });

  it("does not route or downgrade a frontier workload to smaller tiers", () => {
    const result = optimiseLine({ ...line, quality: "frontier" }, catalogue);
    expect(result.recommendedModel).toBe("large");
    expect(result.routedModel).toBeUndefined();
    expect(result.savings.downgrade).toBe(0);
    expect(result.savings.routing).toBe(0);
    expect(result.options.map((option) => option.id)).toEqual(["large"]);
  });

  it("does not route a workload whose current model is below the required tier", () => {
    const current = model("current-small", "small", 1);
    const cheaper = model("cheaper-small", "small", 0.1);
    const qualifying = model("qualifying-mid", "mid", 10);
    const result = optimiseLine({ ...line, model: current.id }, [current, cheaper, qualifying]);
    expect(result.recommendedModel).toBe(current.label);
    expect(result.reason).toContain("below the estimated quality tier");
    expect(result.routedModel).toBeUndefined();
    expect(result.savings.routing).toBe(0);
    expect(result.options.map((option) => option.id)).toEqual([qualifying.id]);
  });

  it("uses batch alone when the provider has no batch cache rate", () => {
    const noStack = {
      ...flagship,
      batch: { short: { input: 5, output: 10 } },
    };
    const result = optimiseLine({
      ...line, quality: "frontier", repeatedPrefixPercent: 100, outputTokens: 0,
    }, [noStack]);
    // Cached standard costs $2.15, while uncached batch costs $5.
    expect(result.savings.batch).toBe(0);
    expect(result.optimisedCost).toBeCloseTo(1.72);
  });

  it("does not claim caching savings for a single request", () => {
    const result = optimiseLine({
      ...line, requests: 1, quality: "frontier", batchPercent: 0,
    }, [flagship]);
    expect(result.savings.caching).toBe(0);
  });

  it("charges cache writes and storage before claiming savings", () => {
    const stored = {
      ...flagship,
      standard: { short: { input: 10, output: 20, cacheRead: 0.01 } },
      cacheStoragePerMillionTokenHour: 200,
    };
    const result = optimiseLine({
      ...line, quality: "frontier", repeatedPrefixPercent: 100, batchPercent: 0,
    }, [stored]);
    expect(result.savings.caching).toBe(0);
  });

  it("skips batch windows longer than the allowed 24 hours", () => {
    const slow = { ...flagship, batchWindowHours: { min: 48, max: 168 } };
    const result = optimiseLine({
      ...line, quality: "frontier", repeatedPrefixPercent: 0,
    }, [slow]);
    expect(result.savings.batch).toBe(0);
  });

  it("uses long-context rates only above the threshold", () => {
    const long = {
      ...flagship,
      longContextAbove: 1000,
      standard: {
        short: { input: 10, output: 20 },
        long: { input: 20, output: 40 },
      },
    };
    const at = optimiseLine({ ...line, quality: "frontier", batchPercent: 0 }, [long]);
    const above = optimiseLine({
      ...line, inputTokens: 1001, quality: "frontier", batchPercent: 0,
    }, [long]);
    expect(at.currentCost).toBeCloseTo(30);
    expect(above.currentCost).toBeCloseTo(60.02);
  });

  it("does not recommend alternatives above the conservative context limit", () => {
    const result = optimiseLine({ ...line, inputTokens: 128_001 }, catalogue);
    expect(result.recommendedModel).toBe("large");
    expect(result.options).toEqual([]);
    expect(result.routedModel).toBeUndefined();
  });

  it("aggregates lines and annual savings", () => {
    const single = optimiseLine(line, catalogue);
    const result = optimiseWorkloads([line, line], catalogue);
    expect(result.currentCost).toBeCloseTo(single.currentCost * 2);
    expect(result.annualSavings).toBeCloseTo(result.monthlySavings * 12);
    expect(result.optimisedCost).toBeCloseTo(single.optimisedCost * 2);
  });

  it("rejects unknown models and empty workloads", () => {
    expect(() => optimiseLine({ ...line, model: "unknown" }, catalogue)).toThrow(RangeError);
    expect(() => optimiseWorkloads([], catalogue)).toThrow(RangeError);
  });
});
