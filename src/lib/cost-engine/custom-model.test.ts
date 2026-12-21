import { describe, expect, it } from "vitest";
import { optimiseLine } from "./optimizer";
import { workloadSchema, type Workload } from "../validation/workload";
import { createDraft, restoreDrafts, validateDrafts } from "../workload-editor/draft";
import { createPublicSnapshot, publicSnapshotSchema } from "../reports/schema";
import { handleEstimate } from "../estimate/server";

const custom: Workload = {
  provider: "custom", model: "my-model-v2",
  customPricing: { providerName: "Example AI", inputPerMillion: 2, outputPerMillion: 5 },
  requests: 1000, inputTokens: 1000, outputTokens: 200,
  task: "chat", quality: "good-enough", repeatedPrefixPercent: 0, batchPercent: 0,
};

describe("user-supplied model pricing", () => {
  it("prices an unlisted model using the supplied rates", () => {
    const line = optimiseLine(custom, []);
    expect(line.currentCost).toBeCloseTo(3);
    expect(line.optimisedCost).toBeCloseTo(3);
    expect(line.currentModel).toBe("Example AI · my-model-v2");
    expect(line.savings.committed).toBe(0);
    expect(line.options).toEqual([]);
  });
  it("requires complete prices and disallows custom prices for catalogue models", () => {
    expect(workloadSchema.safeParse({ ...custom, customPricing: undefined }).success).toBe(false);
    expect(workloadSchema.safeParse({ ...custom, customPricing: { ...custom.customPricing, inputPerMillion: -1 } }).success).toBe(false);
    expect(workloadSchema.safeParse({ ...custom, provider: "openai" }).success).toBe(false);
  });
  it("restores and validates the custom form without converting blank prices to zero", () => {
    const draft = { ...createDraft("one"), provider: "custom" as const, model: custom.model,
      customProvider: "Example AI", customInputPrice: "2", customOutputPrice: "5" };
    expect(restoreDrafts(JSON.stringify([draft]))).toEqual([draft]);
    expect(validateDrafts([draft])).toMatchObject({ success: true, workloads: [
      expect.objectContaining({ customPricing: custom.customPricing }),
    ] });
    expect(validateDrafts([{ ...draft, customInputPrice: "" }])).toMatchObject({
      success: false, errors: { "0.customInputPrice": expect.any(String) },
    });
  });
  it("accepts custom pricing in the estimate API and saved snapshots", async () => {
    const response = await handleEstimate(new Request("https://example.com/api/estimate", {
      method: "POST", headers: { "Content-Type": "application/json", Origin: "https://example.com" },
      body: JSON.stringify({ workloads: [custom] }),
    }));
    expect(response.status).toBe(200);
    const snapshot = createPublicSnapshot([custom]);
    expect(publicSnapshotSchema.safeParse(snapshot).success).toBe(true);
    expect(snapshot.estimate.currentCost).toBeCloseTo(3);
  });
});
