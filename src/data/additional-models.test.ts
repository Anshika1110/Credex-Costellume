import { describe, expect, it } from "vitest";
import { additionalModels } from "./additional-models";
import { modelPricing } from "./model-pricing";

describe("additional provider pricing", () => {
  it("includes all six providers and the priced Mistral tiers", () => {
    expect(new Set(modelPricing.map((model) => model.provider))).toEqual(
      new Set(["openai", "anthropic", "google", "mistral", "deepseek", "groq"]),
    );
    expect(additionalModels.filter((model) => model.provider === "mistral")
      .map((model) => model.size)).toEqual(["flagship", "mid", "small"]);
  });

  it("records Mistral standard and batch rates without assumed cache stacking", () => {
    const large = additionalModels.find((model) => model.id === "mistral-large-4-0");
    expect(large?.standard.short).toEqual({ input: 0.7, output: 2.1, cacheRead: 0.07 });
    expect(large?.batch?.short).toEqual({ input: 0.35, output: 1.05 });
  });

  it("keeps DeepSeek peak and off-peak prices separate", () => {
    const pro = additionalModels.find((model) => model.id === "deepseek-v4-pro");
    expect(pro?.standard.short).toEqual({ input: 1.32, output: 3.96, cacheRead: 0.044 });
    expect(pro?.offPeak?.short).toEqual({ input: 0.66, output: 1.98, cacheRead: 0.022 });
    expect(pro?.batch).toBeUndefined();
  });

  it("records the Groq preview mid-tier without unsupported discounts", () => {
    const qwen = additionalModels.find((model) => model.id === "qwen/qwen3.8-27b");
    expect(qwen?.size).toBe("mid");
    expect(qwen?.standard.short).toEqual({ input: 0.8, output: 4 });
    expect(qwen?.batch).toBeUndefined();
    expect(qwen?.sourceUrl).toBe("https://console.groq.com/docs/models");
  });

  it("does not stack Groq batch and cache discounts", () => {
    const groq = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"].map((id) => {
      const model = additionalModels.find((item) => item.provider === "groq" && item.id === id);
      if (!model) throw new Error(`Missing Groq model: ${id}`);
      return model;
    });
    for (const model of groq) {
      expect(model.standard.short.cacheRead).toBeCloseTo(model.standard.short.input / 2);
      expect(model.batch?.short.input).toBeCloseTo(model.standard.short.input / 2);
      expect(model.batch?.short.output).toBeCloseTo(model.standard.short.output / 2);
      expect(model.batch?.short.cacheRead).toBeUndefined();
      expect(model.batchWindowHours).toEqual({ min: 24, max: 168 });
    }
  });
});
