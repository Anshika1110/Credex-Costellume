import { describe, expect, it } from "vitest";
import { landingExamples } from "./landing-examples";

describe("landing savings examples", () => {
  it("provides distinct, labelled workloads for the preview selector", () => {
    const examples = landingExamples();
    expect(examples.length).toBeGreaterThan(1);
    expect(new Set(examples.map((example) => example.id)).size).toBe(examples.length);
    for (const example of examples) {
      expect(example.label).toBeTruthy();
      expect(example.description).toBeTruthy();
    }
  });

  it("shows internally consistent costs from the deterministic engine", () => {
    for (const example of landingExamples()) {
      expect(example.currentCost).toBeGreaterThan(0);
      expect(example.optimisedCost).toBeGreaterThanOrEqual(0);
      expect(example.monthlySavings).toBeCloseTo(example.currentCost - example.optimisedCost);
      expect(example.annualSavings).toBeCloseTo(example.monthlySavings * 12);
    }
  });
});
