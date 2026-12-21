import { describe, expect, it } from "vitest";
import { modelPricing, type ModelPricing } from "./model-pricing";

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
        model.batch?.short,
        model.batch?.long,
        model.offPeak?.short,
      ];

      for (const rates of rateSets) {
        if (!rates) continue;

        for (const value of Object.values(rates)) {
          expect(
            typeof value === "number" &&
            Number.isFinite(value) &&
            value >= 0,
          ).toBe(true);
        }
      }
    }
  });

  it("records the official pricing source and check date", () => {
    const sources: Partial<Record<ModelPricing["provider"], string>> = {
      openai: "https://developers.openai.com/api/docs/pricing",
      anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
      google: "https://ai.google.dev/gemini-api/docs/pricing",
      mistral: "https://docs.mistral.ai/inference/pricing",
      deepseek: "https://api-docs.deepseek.com/quick_start/pricing/",
      groq: "https://console.groq.com/docs/models",
    };

    for (const model of modelPricing) {
      const modelPage = model.provider === "openai" &&
        model.sourceUrl === `https://developers.openai.com/api/docs/models/${model.id}`;
      expect(model.sourceUrl === sources[model.provider] || modelPage).toBe(true);
      expect(model.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("matches the recorded Astra standard and batch rates", () => {
    const astra = modelPricing.find(
      (model) => model.id === "gpt-6.3-astra",
    );

    expect(astra?.standard.short.input).toBe(8);
    expect(astra?.standard.short.output).toBe(40);
    expect(astra?.batch?.short.input).toBe(4);
    expect(astra?.standard.long?.output).toBe(60);
  });

  it("records Claude Haiku's long-prompt pricing", () => {
    const haiku = modelPricing.find(
      (model) => model.id === "claude-haiku-5-5",
    );

    expect(haiku?.longContextAbove).toBe(100_000);
    expect(haiku?.standard.long?.input).toBe(0.5);
    expect(haiku?.batch?.long?.output).toBe(1.25);
    expect(haiku?.standard.short.cacheWrite5m).toBe(0.125);
    expect(haiku?.sourceUrl).toBe(
      "https://platform.claude.com/docs/en/about-claude/pricing",
    );
  });

  it("records Gemini Flash pricing and storage fees", () => {
    const flash = modelPricing.find(
      (model) => model.id === "gemini-3.8-flash",
    );

    expect(flash?.standard.short.input).toBe(0.75);
    expect(flash?.batch?.short.output).toBe(1.875);
    expect(flash?.batch?.short.cacheRead).toBe(0.0375);
    expect(flash?.cacheStoragePerMillionTokenHour).toBe(0.5);
    expect(flash?.pricingReviewBy).toBe("2026-12-31");
  });

  it("records DeepSeek peak and off-peak prices", () => {
    const flash = modelPricing.find(
      (model) => model.id === "deepseek-flash",
    );

    expect(flash?.standard.short.input).toBe(0.3);
    expect(flash?.offPeak?.short.input).toBe(0.15);
    expect(flash?.batch).toBeUndefined();
  });

  it("records Groq's batch processing window", () => {
    const model = modelPricing.find(
      (item) => item.id === "openai/gpt-oss-120b",
    );

    expect(model?.batchWindowHours).toEqual({
      min: 24,
      max: 168,
    });
  });
  it("records the added OpenAI and Gemini model rates", () => {
    const terra = modelPricing.find((model) => model.id === "gpt-6.1-terra");
    const neon = modelPricing.find((model) => model.id === "gemini-4-neon");
    const hydrogen = modelPricing.find((model) => model.id === "gemini-4-hydrogen");
    expect(terra?.standard.short.input).toBe(1);
    expect(terra?.standard.long?.output).toBe(7.5);
    expect(neon?.standard.short.output).toBe(15);
    expect(hydrogen?.batch?.short.input).toBe(0.75);
    expect(neon?.implicitCacheOnly).toBe(true);
    expect(hydrogen?.implicitCacheOnly).toBe(true);
  });
});