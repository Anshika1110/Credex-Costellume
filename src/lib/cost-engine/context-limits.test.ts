import { describe, expect, it } from "vitest";
import type { ModelPricing } from "../../data/model-pricing";
import type { Workload } from "../validation/workload";
import { optimiseLine } from "./optimizer";

function model(id: string, size: ModelPricing["size"], input: number, contextWindowTokens: number): ModelPricing {
  return {
    id, label: id, provider: "openai", size, contextWindowTokens,
    standard: { short: { input, output: input } },
    sourceUrl: "https://example.com/pricing", checkedOn: "2026-12-22",
  };
}

const current = model("current", "flagship", 10, 10_000);
const line: Workload = {
  provider: "openai", model: "current", requests: 1000,
  inputTokens: 1000, outputTokens: 300, task: "chat", quality: "good-enough",
  repeatedPrefixPercent: 0, batchPercent: 0,
};

describe("recommendation context limits", () => {
  it("excludes cheaper alternatives whose context is too small", () => {
    const short = model("short", "mid", 2, 1299);
    const result = optimiseLine(line, [current, short]);
    expect(result.recommendedModel).toBe("current");
    expect(result.options.map((option) => option.id)).toEqual(["current"]);
  });

  it("allows an alternative exactly at the context limit", () => {
    const fitting = model("fitting", "mid", 2, 1300);
    expect(optimiseLine(line, [current, fitting]).recommendedModel).toBe("fitting");
  });

  it("does not route to a smaller model that cannot fit the request", () => {
    const mid = model("mid", "mid", 5, 2000);
    const short = model("short", "small", 1, 1299);
    const result = optimiseLine(line, [current, mid, short]);
    expect(result.recommendedModel).toBe("mid");
    expect(result.routedModel).toBeUndefined();
    expect(result.savings.routing).toBe(0);
    expect(result.savings.caching).toBe(0);
    expect(result.savings.batch).toBe(0);
  });
});
