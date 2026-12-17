import { describe, expect, it } from "vitest";
import { workloadSchema, workloadsSchema } from "./workload";

const validWorkload = {
  provider: "openai",
  model: "example-model",
  requests: 10000,
  inputTokens: 1000,
  outputTokens: 300,
  task: "chat",
  quality: "good-enough",
  repeatedPrefixPercent: 40,
  batchPercent: 20,
};

describe("workload validation", () => {
  it("accepts a valid workload", () => {
    expect(workloadSchema.safeParse(validWorkload).success).toBe(true);
  });

  it("rejects unsupported providers", () => {
    expect(
      workloadSchema.safeParse({
        ...validWorkload,
        provider: "unknown",
      }).success,
    ).toBe(false);
  });

  it("rejects fractional request counts", () => {
    expect(
      workloadSchema.safeParse({
        ...validWorkload,
        requests: 1.5,
      }).success,
    ).toBe(false);
  });

  it("rejects negative token counts", () => {
    expect(
      workloadSchema.safeParse({
        ...validWorkload,
        inputTokens: -1,
      }).success,
    ).toBe(false);
  });

  it("rejects percentages outside 0–100", () => {
    expect(
      workloadSchema.safeParse({
        ...validWorkload,
        repeatedPrefixPercent: 101,
      }).success,
    ).toBe(false);

    expect(
      workloadSchema.safeParse({
        ...validWorkload,
        batchPercent: -1,
      }).success,
    ).toBe(false);
  });

  it("accepts multiple workloads and rejects an empty list", () => {
    expect(
      workloadsSchema.safeParse([validWorkload, validWorkload]).success,
    ).toBe(true);

    expect(workloadsSchema.safeParse([]).success).toBe(false);
  });
});