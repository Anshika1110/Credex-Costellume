import { describe, expect, it } from "vitest";
import { modelPricing } from "./model-pricing";
import { otherModels } from "./other-models";
import { catalogueProviderSchema } from "../lib/validation/workload";

describe("expanded catalogue", () => {
  it("contains priced models for every supported provider with unique IDs", () => {
    expect(new Set(modelPricing.map((model) => model.id)).size).toBe(modelPricing.length);
    for (const provider of catalogueProviderSchema.options) {
      expect(modelPricing.some((model) => model.provider === provider)).toBe(true);
    }
  });

  it("marks input-only and restricted models for safe handling", () => {
    const inputOnly = modelPricing.filter((model) => model.inputOnly);
    expect(inputOnly.length).toBeGreaterThan(0);
    for (const model of inputOnly) {
      expect(model.specialty).toBe(true);
      expect(model.standard.short.output).toBe(0);
    }
    expect(modelPricing.find((model) => model.id === "gpt-6-cyber")?.availability).toBe("restricted");
  });

  it("keeps other billing types outside the priced catalogue", () => {
    const ids = new Set(modelPricing.map((model) => model.id));
    for (const model of otherModels) {
      if (model.id) expect(ids.has(model.id)).toBe(false);
      expect(model.sourceUrl).toMatch(/^https:\/\//);
    }
  });
});
