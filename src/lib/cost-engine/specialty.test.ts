import { describe, expect, it } from "vitest";
import { optimiseLine } from "./optimizer";
import { createDraft, validateDrafts } from "../workload-editor/draft";
import type { Workload } from "../validation/workload";

const embedding: Workload = {
  provider: "openai", model: "text-embedding-3-small",
  requests: 1_000_000, inputTokens: 1000, outputTokens: 0,
  task: "classification-extraction", quality: "cheapest",
  repeatedPrefixPercent: 0, batchPercent: 0,
};

describe("specialized models", () => {
  it("prices input-only models without suggesting a chat substitute", () => {
    const report = optimiseLine(embedding);
    expect(report.currentCost).toBeCloseTo(20);
    expect(report.optimisedCost).toBeCloseTo(20);
    expect(report.options).toEqual([]);
    expect(report.recommendedModel).toBe(report.currentModel);
  });

  it("rejects output tokens for input-only models", () => {
    expect(() => optimiseLine({ ...embedding, outputTokens: 1 })).toThrow(RangeError);
    const result = validateDrafts([{
      ...createDraft("one"), model: embedding.model, outputTokens: "1",
    }]);
    expect(result).toMatchObject({ success: false, errors: { "0.outputTokens": expect.any(String) } });
  });

  it("rejects requests beyond a model's context window", () => {
    expect(() => optimiseLine({
      ...embedding, provider: "groq", model: "meta-llama/llama-prompt-guard-2-22m",
      inputTokens: 513,
    })).toThrow(RangeError);
  });
});
