import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { INTAKE_PROMPT } from "./prompt";
import { restoreDrafts, validateDrafts } from "../workload-editor/draft";
import { intakeJsonSchema, intakeOutputSchema, intakeToDrafts } from "./schema";

const line = {
  provider: "google", model: "gemini-3.8-flash",
  requests: 40000, inputTokens: 1000, outputTokens: 300,
  task: "chat", quality: "good-enough",
  repeatedPrefixPercent: 40, batchPercent: 0,
  inferredFields: ["task"],
} as const;

describe("intake schema and review", () => {
  it("validates structured output and retains inferred markers", () => {
    const parsed = intakeOutputSchema.parse({ workloads: [line] });
    const drafts = intakeToDrafts(parsed);
    expect(drafts[0]).toMatchObject({
      provider: "google", model: "gemini-3.8-flash",
      requests: "40000", inferredFields: ["task"], reviewed: false,
    });
    expect(restoreDrafts(JSON.stringify(drafts))).toEqual(drafts);
    expect(validateDrafts(drafts).success).toBe(true);
  });

  it("leaves missing quantities blank and marks defaults as inferred", () => {
    const parsed = intakeOutputSchema.parse({ workloads: [{
      ...line, provider: null, model: null, requests: null, inputTokens: null,
      outputTokens: null, task: null, quality: null,
      repeatedPrefixPercent: null, batchPercent: null, inferredFields: [],
    }] });
    const drafts = intakeToDrafts(parsed);
    expect(drafts[0].requests).toBe("");
    expect(drafts[0].inputTokens).toBe("");
    expect(drafts[0].inferredFields).toEqual(expect.arrayContaining([
      "provider", "model", "requests", "inputTokens", "outputTokens", "task", "quality",
      "repeatedPrefixPercent", "batchPercent",
    ]));
    expect(validateDrafts(drafts).success).toBe(false);
  });

  it("uses the catalogue provider for a known model and flags conflicts", () => {
    const parsed = intakeOutputSchema.parse({ workloads: [{ ...line, provider: "openai" }] });
    const draft = intakeToDrafts(parsed)[0];
    expect(draft.provider).toBe("google");
    expect(draft.inferredFields).toContain("provider");
  });

  it("sets output tokens to zero for input-only models and flags the change", () => {
    const parsed = intakeOutputSchema.parse({ workloads: [{
      ...line, provider: "openai", model: "text-embedding-3-small", outputTokens: 300,
    }] });
    const draft = intakeToDrafts(parsed)[0];
    expect(draft.outputTokens).toBe("0");
    expect(draft.inferredFields).toContain("outputTokens");
  });

  it("rejects invalid numbers, empty lists and excessive lines", () => {
    expect(intakeOutputSchema.safeParse({ workloads: [{ ...line, batchPercent: 101 }] }).success).toBe(false);
    expect(intakeOutputSchema.safeParse({ workloads: [{ ...line, requests: -1 }] }).success).toBe(false);
    expect(intakeOutputSchema.safeParse({ workloads: [] }).success).toBe(false);
    expect(intakeOutputSchema.safeParse({ workloads: Array(6).fill(line) }).success).toBe(false);
  });

  it("provides a strict structured-output object schema", () => {
    expect(intakeJsonSchema()).toMatchObject({
      type: "object", additionalProperties: false, required: ["workloads"],
      properties: { workloads: { items: { additionalProperties: false } } },
    });
  });
  it("keeps the documented prompt and output schema in sync", () => {
    const document = readFileSync("PROMPTS.md", "utf8").replace(/\r\n/g, "\n");
    const prompt = document.match(/## System instructions\n\n```text\n([\s\S]*?)\n```/)?.[1];
    const schema = document.match(/## Output schema[\s\S]*?```json\n([\s\S]*?)\n```/)?.[1];
    expect(prompt).toBe(INTAKE_PROMPT);
    expect(schema).toBeDefined();
    expect(JSON.parse(schema!)).toEqual(intakeJsonSchema());
  });
});
