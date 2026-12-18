import { describe, expect, it, vi } from "vitest";
import type { Workload } from "../validation/workload";
import { modelPricing } from "../../data/model-pricing";
import { createPublicSnapshot, leadRequestSchema, publicSnapshotSchema, reportSlugSchema } from "./schema";
import { appOrigin, handleSaveReport, loadPublicReport } from "./server";
import { MAX_REPORT_BODY_BYTES } from "./request";

const workload: Workload = {
  provider: modelPricing[0].provider, model: modelPricing[0].id,
  requests: 10000, inputTokens: 1000, outputTokens: 200,
  task: "chat", quality: "good-enough", repeatedPrefixPercent: 40, batchPercent: 20,
};
const body = { email: "friend@example.com", company: "Private Company", role: "Engineer",
  publishConsent: true, workloads: [workload] };
const env: NodeJS.ProcessEnv = {
  NODE_ENV: "test", APP_URL: "http://localhost:3000",
  SUPABASE_URL: "https://example.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "test-service",
  REPORT_HASH_SECRET: "x".repeat(32), RESEND_API_KEY: "test-resend",
  RESEND_FROM_EMAIL: "reports@example.com",
};
function request(data: unknown, origin?: string) {
  return new Request("http://localhost:3000/api/reports", {
    method: "POST", headers: { "Content-Type": "application/json", ...(origin ? { Origin: origin } : {}) },
    body: JSON.stringify(data),
  });
}
function mockFetch(...responses: Response[]) {
  const fn = vi.fn<typeof fetch>();
  for (const response of responses) fn.mockResolvedValueOnce(response);
  return fn;
}

describe("public report snapshot", () => {
  it("contains validated workloads and server-calculated estimates only", () => {
    const snapshot = createPublicSnapshot([workload]);
    expect(publicSnapshotSchema.safeParse(snapshot).success).toBe(true);
    expect(JSON.stringify(snapshot)).not.toContain(body.email);
    expect(JSON.stringify(snapshot)).not.toContain(body.company);
    expect(snapshot.estimate.lines).toHaveLength(1);
  });
  it("rejects private fields, unknown models and oversized quantities", () => {
    expect(publicSnapshotSchema.safeParse({ ...createPublicSnapshot([workload]), email: body.email }).success).toBe(false);
    expect(() => createPublicSnapshot([{ ...workload, model: "private free text" }])).toThrow();
    expect(leadRequestSchema.safeParse({ ...body, workloads: [{ ...workload, requests: 1e12 }] }).success).toBe(false);
  });
  it("requires consent and an email, and accepts only safe slugs", () => {
    expect(leadRequestSchema.safeParse({ ...body, publishConsent: false }).success).toBe(false);
    expect(leadRequestSchema.safeParse({ ...body, email: "invalid" }).success).toBe(false);
    expect(reportSlugSchema.safeParse("../private").success).toBe(false);
  });
});

describe("report saving", () => {
  it("stores a recomputed snapshot before sending a link and hashes rate-limit identifiers", async () => {
    const fetcher = mockFetch(Response.json({ allowed: true }), Response.json({ id: "email-id" }), new Response(null, { status: 204 }));
    const result = await handleSaveReport(request(body), { env, fetcher });
    expect(result.status).toBe(201);
    const data = await result.json();
    expect(data.emailSent).toBe(true);
    expect(data.reportUrl).toMatch(/^http:\/\/localhost:3000\/reports\/[A-Za-z0-9_-]{32}$/);
    const guard = JSON.parse(String(fetcher.mock.calls[0][1]?.body));
    expect(guard.p_email).toBe(body.email);
    expect(guard.p_ip_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(guard.p_email_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(guard.p_snapshot)).not.toContain(body.email);
    expect(JSON.stringify(guard.p_snapshot)).not.toContain(body.company);
    expect(String(fetcher.mock.calls[1][0])).toBe("https://api.resend.com/emails");
    expect(JSON.parse(String(fetcher.mock.calls[1][1]?.body)).text).toContain(data.reportUrl);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
  it("does not send when the shared rate limit denies the request", async () => {
    const fetcher = mockFetch(Response.json({ allowed: false, reason: "rate" }));
    expect((await handleSaveReport(request(body), { env, fetcher })).status).toBe(429);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("returns the saved link when email delivery is unconfirmed", async () => {
    const fetcher = mockFetch(Response.json({ allowed: true }), new Response(null, { status: 500 }), new Response(null, { status: 204 }));
    const result = await handleSaveReport(request(body), { env, fetcher });
    expect(result.status).toBe(201);
    expect(await result.json()).toMatchObject({ emailSent: false, reportUrl: expect.any(String) });
  });
  it("fails closed for missing configuration, cross-origin requests and invalid input", async () => {
    const fetcher = mockFetch();
    expect((await handleSaveReport(request(body), { env: { NODE_ENV: "test" }, fetcher })).status).toBe(503);
    expect((await handleSaveReport(request(body, "https://other.example"), { env, fetcher })).status).toBe(403);
    expect((await handleSaveReport(request({ ...body, publishConsent: false }), { env, fetcher })).status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("names failed configuration checks without exposing values", async () => {
    const fetcher = mockFetch();
    const result = await handleSaveReport(request(body), {
      env: { ...env, APP_URL: "http://not-local.example", REPORT_HASH_SECRET: "short-private-value" },
      fetcher,
    });
    expect(result.status).toBe(503);
    const response = await result.json();
    expect(response.error).toContain("APP_URL");
    expect(response.error).toContain("REPORT_HASH_SECRET");
    expect(response.error).not.toContain("short-private-value");
    expect(response.error).not.toContain("test-service");
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("rejects oversized bodies and unknown models before storage", async () => {
    const fetcher = mockFetch();
    const oversized = request({ ...body, company: "x".repeat(MAX_REPORT_BODY_BYTES) });
    expect((await handleSaveReport(oversized, { env, fetcher })).status).toBe(413);
    expect((await handleSaveReport(request({ ...body, workloads: [{ ...workload, model: "unknown" }] }), { env, fetcher })).status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("rejects follow-up interests that do not match the calculated savings", async () => {
    const fetcher = mockFetch();
    expect((await handleSaveReport(request({ ...body, interest: "call",
      workloads: [{ ...workload, requests: 1 }] }), { env, fetcher })).status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });
});

describe("public report retrieval", () => {
  const slug = "a".repeat(32);
  it("reads only the snapshot and validates stored data", async () => {
    const snapshot = createPublicSnapshot([workload]);
    const fetcher = mockFetch(Response.json([{ snapshot }]));
    expect(await loadPublicReport(slug, { env, fetcher })).toEqual({ status: "found", snapshot });
    expect(String(fetcher.mock.calls[0][0])).toContain("select=snapshot");
    expect(String(fetcher.mock.calls[0][0])).not.toContain("leads");
  });
  it("distinguishes missing, invalid and unavailable reports", async () => {
    const fetcher = mockFetch(Response.json([]), Response.json([{ snapshot: { email: body.email } }]));
    expect(await loadPublicReport("../bad", { env, fetcher })).toEqual({ status: "missing" });
    expect(await loadPublicReport(slug, { env, fetcher })).toEqual({ status: "missing" });
    expect(await loadPublicReport(slug, { env, fetcher })).toEqual({ status: "unavailable" });
    expect(await loadPublicReport(slug, { env: { NODE_ENV: "test" }, fetcher })).toEqual({ status: "unavailable" });
  });
  it("requires a trusted origin for production report links", () => {
    expect(appOrigin({ NODE_ENV: "production", APP_URL: "http://localhost:3000" })).toBeNull();
    expect(appOrigin({ NODE_ENV: "production", APP_URL: "https://example.com/path" })).toBeNull();
    expect(appOrigin({ NODE_ENV: "production", APP_URL: "https://example.com" })).toBe("https://example.com");
  });
});
