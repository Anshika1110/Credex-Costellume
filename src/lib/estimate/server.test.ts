import { describe, expect, it } from "vitest";
import { optimiseWorkloads } from "../cost-engine/optimizer";
import { estimateResponseSchema } from "../cost-engine/report-schema";
import { createDraft, validateDrafts } from "../workload-editor/draft";
import { handleEstimate } from "./server";

const parsed = validateDrafts([createDraft("test")]);
if (!parsed.success) throw new Error("Invalid test fixture.");
const workloads = parsed.workloads;

function request(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://example.com/api/estimate", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

describe("estimate endpoint", () => {
  it("returns the same deterministic report as the cost engine", async () => {
    const response = await handleEstimate(request({ workloads }, { Origin: "https://example.com" }));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const parsedResponse = estimateResponseSchema.parse(await response.json());
    expect(parsedResponse.report).toEqual(optimiseWorkloads(workloads));
  });

  it("rejects cross-origin requests and non-JSON content", async () => {
    expect((await handleEstimate(request({ workloads }, { Origin: "https://other.example" }))).status).toBe(403);
    expect((await handleEstimate(request({ workloads }, { "Content-Type": "text/plain" }))).status).toBe(415);
  });

  it("rejects malformed JSON and unknown fields", async () => {
    const malformed = new Request("https://example.com/api/estimate", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: "{",
    });
    expect((await handleEstimate(malformed)).status).toBe(400);
    expect((await handleEstimate(request({ workloads, extra: true }))).status).toBe(400);
    expect((await handleEstimate(request({ workloads: [{ ...workloads[0], secret: "no" }] }))).status).toBe(400);
  });

  it("rejects empty, excessive and out-of-range workloads", async () => {
    for (const items of [[], Array(51).fill(workloads[0]), [{ ...workloads[0], inputTokens: 10_000_001 }]]) {
      expect((await handleEstimate(request({ workloads: items }))).status).toBe(400);
    }
  });

  it("rejects an unknown model or mismatched provider", async () => {
    const response = await handleEstimate(request({ workloads: [{ ...workloads[0], model: "unknown" }] }));
    expect(response.status).toBe(422);
    const mismatch = await handleEstimate(request({ workloads: [{ ...workloads[0], provider: "groq" }] }));
    expect(mismatch.status).toBe(422);
  });

  it("limits streamed request bodies even without a content-length header", async () => {
    const response = await handleEstimate(request({ workloads, extra: "x".repeat(48_001) }));
    expect(response.status).toBe(413);
  });
});
