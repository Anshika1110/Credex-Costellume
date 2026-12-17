import { describe, expect, it } from "vitest";
import { modelPricing } from "./model-pricing";

describe("model pricing catalogue", () => {
  it("has unique model IDs", () => {
    expect(new Set(modelPricing.map((model) => model.id)).size)
      .toBe(modelPricing.length);
  });

  it("includes flagship, mid and small OpenAI models", () => {
    const sizes = modelPricing
      .filter((model) => model.provider === "openai")
      .map((model) => model.size);

    expect(sizes).toEqual(
      expect.arrayContaining(["flagship", "mid", "small"]),
    );
  });

  it("records finite, non-negative rates", () => {
    for (const model of modelPricing) {
      const rateSets = [
        model.standard.short,
        model.standard.long,
        model.batch.short,
        model.batch.long,
      ];

      for (const rates of rateSets) {
        for (const value of Object.values(rates)) {
          expect(Number.isFinite(value) && value >= 0).toBe(true);
        }
      }
    }
  });

  it("records the official pricing source and check date", () => {
    for (const model of modelPricing) {
      expect(model.sourceUrl)
        .toBe("https://developers.openai.com/api/docs/pricing");
      expect(model.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("matches the recorded Astra standard and batch rates", () => {
    const astra = modelPricing.find(
      (model) => model.id === "gpt-6.3-astra",
    );

    expect(astra?.standard.short.input).toBe(8);
    expect(astra?.standard.short.output).toBe(40);
    expect(astra?.batch.short.input).toBe(4);
    expect(astra?.standard.long.output).toBe(60);
  });
});