import { describe, expect, it } from "vitest";
import {
  createDraft,
  nextDraftId,
  pickerProvider,
  modelsForProvider,
  restoreDrafts,
  validateDrafts,
} from "./draft";

describe("workload editor drafts", () => {
  it("keeps the chosen provider visible for a manually priced model", () => {
    const draft = { ...createDraft("one"), provider: "custom" as const,
      customProviderChoice: "openai" as const, customProvider: "OpenAI", model: "unlisted" };
    expect(pickerProvider(draft)).toBe("openai");
    expect(pickerProvider(restoreDrafts(JSON.stringify([draft]))![0])).toBe("openai");
    expect(pickerProvider({ ...draft, customProviderChoice: undefined })).toBe("custom");
  });
  it("allocates an unused ID after restoring or removing workloads", () => {
    expect(nextDraftId([createDraft("workload-1"), createDraft("workload-3")])).toBe("workload-2");
  });

  it("converts valid form values to typed workloads", () => {
    const result = validateDrafts([createDraft("one")]);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.workloads[0].requests).toBe(10000);
      expect(result.workloads[0].inputTokens).toBe(1000);
    }
  });

  it("rejects blank numbers instead of treating them as zero", () => {
    const result = validateDrafts([{ ...createDraft("one"), inputTokens: "" }]);
    expect(result).toMatchObject({
      success: false,
      errors: { "0.inputTokens": expect.any(String) },
    });
  });

  it("rejects invalid requests and percentages", () => {
    const result = validateDrafts([{
      ...createDraft("one"),
      requests: "1.5",
      batchPercent: "101",
    }]);
    expect(result).toMatchObject({
      success: false,
      errors: {
        "0.requests": expect.any(String),
        "0.batchPercent": expect.any(String),
      },
    });
  });

  it("rejects a model belonging to a different provider", () => {
    const draft = createDraft("one");
    const result = validateDrafts([{ ...draft, model: modelsForProvider("google")[0].id }]);
    expect(result).toMatchObject({
      success: false,
      errors: { "0.model": expect.any(String) },
    });
  });

  it("restores multiple drafts and rejects corrupted or duplicate data", () => {
    const drafts = [createDraft("one"), createDraft("two")];
    expect(restoreDrafts(JSON.stringify(drafts))).toEqual(drafts);
    expect(restoreDrafts("{")).toBeNull();
    expect(restoreDrafts(JSON.stringify([drafts[0], drafts[0]]))).toBeNull();
    expect(restoreDrafts("[]")).toBeNull();
  });
});
