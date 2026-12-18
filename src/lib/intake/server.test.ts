import { describe, expect, it, vi } from "vitest";
import { handleIntake, parseModelResponse } from "./server";

const env: NodeJS.ProcessEnv = {
  NODE_ENV: "test",
  INTAKE_AI_ENABLED: "true",
  OPENAI_API_KEY: "test-key",
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "test-service-key",
  INTAKE_IP_HASH_SECRET: "a".repeat(32),
};

const output = {
  workloads: [{
    provider: "openai", model: "gpt-6-luna", requests: 1000,
    inputTokens: 200, outputTokens: 50, task: "classification-extraction",
    quality: "good-enough", repeatedPrefixPercent: 30, batchPercent: 10,
    inferredFields: [],
  }],
};

function modelResponse(value: unknown = output) {
  return {
    status: "completed",
    output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(value) }] }],
  };
}

function request(body: unknown = { description: "Classify 1,000 requests a month." }, headers = {}) {
  return new Request("http://localhost:3000/api/intake", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

function guardResponse(allowed = true, reason?: string) {
  return Response.json({ allowed, reason, day: new Date().toISOString().slice(0, 10) });
}

describe("intake endpoint", () => {
  it("validates model output and rejects refusals and malformed data", () => {
    expect(parseModelResponse(modelResponse())).toEqual(output);
    expect(parseModelResponse(modelResponse({ workloads: [{ ...output.workloads[0], requests: -1 }] }))).toBeNull();
    expect(parseModelResponse({ status: "incomplete", output: [] })).toBeNull();
    expect(parseModelResponse({
      status: "completed", output: [{ type: "message", content: [{ type: "refusal" }] }],
    })).toBeNull();
  });

  it("reserves budget before calling OpenAI and returns unreviewed drafts", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(guardResponse())
      .mockResolvedValueOnce(Response.json(modelResponse()));
    const response = await handleIntake(request(), { env, fetcher: fetcher as typeof fetch });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      drafts: [{ model: "gpt-6-luna", reviewed: false, requests: "1000" }],
    });
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher.mock.calls[0][0]).toContain("/rpc/reserve_intake_request");
    const guardBody = JSON.parse(fetcher.mock.calls[0][1].body);
    expect(guardBody.p_ip_hash).toMatch(/^[a-f0-9]{64}$/);
    const payload = JSON.parse(fetcher.mock.calls[1][1].body);
    expect(payload).toMatchObject({
      model: "gpt-6-luna", store: false, max_output_tokens: 2048,
      text: { format: { type: "json_schema", strict: true } },
    });
  });

  it("keeps manual entry available when configuration is absent", async () => {
    const fetcher = vi.fn();
    const response = await handleIntake(request(), { env: { NODE_ENV: "test" }, fetcher: fetcher as typeof fetch });
    expect(response.status).toBe(503);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("does not call OpenAI when the shared guard denies or fails", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(guardResponse(false, "rate"));
    const response = await handleIntake(request(), { env, fetcher: fetcher as typeof fetch });
    expect(response.status).toBe(429);
    expect(fetcher).toHaveBeenCalledTimes(1);
    const failed = vi.fn().mockRejectedValueOnce(new Error("database offline"));
    expect((await handleIntake(request(), { env, fetcher: failed as typeof fetch })).status).toBe(503);
    expect(failed).toHaveBeenCalledTimes(1);
  });

  it("rejects invalid, oversized and cross-origin input before calling providers", async () => {
    const fetcher = vi.fn();
    for (const req of [
      request({ description: "" }),
      request({ description: "x".repeat(4001) }),
      request({ description: "hello" }, { Origin: "https://other.example" }),
      request({ description: "hello" }, { "Content-Length": "24001" }),
    ]) {
      expect((await handleIntake(req, { env, fetcher: fetcher as typeof fetch })).ok).toBe(false);
    }
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("falls back after invalid or failed model output without retrying", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(guardResponse())
      .mockResolvedValueOnce(Response.json(modelResponse({ workloads: [] })));
    expect((await handleIntake(request(), { env, fetcher: fetcher as typeof fetch })).status).toBe(422);
    expect(fetcher).toHaveBeenCalledTimes(2);
    const failed = vi.fn()
      .mockResolvedValueOnce(guardResponse())
      .mockRejectedValueOnce(new Error("timeout"));
    expect((await handleIntake(request(), { env, fetcher: failed as typeof fetch })).status).toBe(503);
    expect(failed).toHaveBeenCalledTimes(2);
  });

  it("fails closed for untrusted production IPs and stale budget days", async () => {
    const fetcher = vi.fn();
    const production: NodeJS.ProcessEnv = { ...env, NODE_ENV: "production" };
    expect((await handleIntake(request(), { env: production, fetcher: fetcher as typeof fetch })).status).toBe(503);
    expect(fetcher).not.toHaveBeenCalled();
    const stale = vi.fn().mockResolvedValueOnce(Response.json({ allowed: true, day: "2000-01-01" }));
    expect((await handleIntake(request(), { env, fetcher: stale as typeof fetch })).status).toBe(503);
    expect(stale).toHaveBeenCalledTimes(1);
  });
});
