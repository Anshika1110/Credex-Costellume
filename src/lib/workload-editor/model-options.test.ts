import { describe, expect, it } from "vitest";
import { modelPricing } from "../../data/model-pricing";
import { findPricedModel, groupedModelOptions, moveActiveOption } from "./model-options";

describe("grouped model options", () => {
  it("moves through model options in either direction and wraps", () => {
    expect(moveActiveOption(-1, 1, 4)).toBe(0);
    expect(moveActiveOption(-1, -1, 4)).toBe(3);
    expect(moveActiveOption(3, 1, 4)).toBe(0);
    expect(moveActiveOption(0, -1, 4)).toBe(3);
    expect(moveActiveOption(0, 1, 0)).toBe(-1);
  });
  it("groups every priced model under its provider", () => {
    const { groups, matchCount, total } = groupedModelOptions("", "");
    expect(groups).toHaveLength(6);
    expect(matchCount).toBe(modelPricing.length);
    expect(total).toBe(modelPricing.length);
    for (const group of groups) {
      expect(group.models.every((model) => model.provider === group.provider)).toBe(true);
    }
  });

  it("filters by provider or model while preserving the current selection", () => {
    const { groups, matchCount } = groupedModelOptions("gemini neon", "gpt-6.3-astra");
    expect(matchCount).toBe(1);
    expect(groups.flatMap((group) => group.models.map((model) => model.id)))
      .toEqual(expect.arrayContaining(["gemini-4-neon", "gpt-6.3-astra"]));
    expect(findPricedModel("gemini-4-neon")?.provider).toBe("google");
    expect(findPricedModel("missing")).toBeUndefined();
  });

  it("only lists models belonging to the selected provider", () => {
    const { groups, matchCount, total } = groupedModelOptions("", "gemini-4-neon", "openai");
    expect(groups).toHaveLength(1);
    expect(groups[0].provider).toBe("openai");
    expect(groups[0].models.every((model) => model.provider === "openai")).toBe(true);
    expect(matchCount).toBe(total);
    expect(groups[0].models.some((model) => model.id === "gemini-4-neon")).toBe(false);
  });

  it("searches within the selected provider and keeps its selected model", () => {
    const { groups, matchCount } = groupedModelOptions("gemini neon", "gpt-6.3-astra", "openai");
    expect(matchCount).toBe(0);
    expect(groups.flatMap((group) => group.models.map((model) => model.id))).toEqual(["gpt-6.3-astra"]);
  });
});
