import { createHmac, randomBytes } from "node:crypto";
import { z } from "zod";
import {
  createPublicSnapshot, leadRequestSchema, publicSnapshotSchema, reportSlugSchema,
  type PublicSnapshot,
} from "./schema";
import { readReportJson, reportClientIp } from "./request";

type Dependencies = { env: NodeJS.ProcessEnv; fetcher: typeof fetch };

const guardSchema = z.object({
  allowed: z.boolean(),
  reason: z.enum(["invalid", "rate"]).optional(),
});

function reply(status: number, error: string) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

function safeOrigin(raw: string | undefined, allowLocal: boolean): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const local = ["localhost", "127.0.0.1"].includes(url.hostname);
    if ((url.protocol !== "https:" && !(allowLocal && local && url.protocol === "http:")) ||
      url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function appOrigin(env: NodeJS.ProcessEnv) {
  return safeOrigin(env.APP_URL, env.NODE_ENV === "development" || env.NODE_ENV === "test");
}

function databaseConfig(env: NodeJS.ProcessEnv) {
  const url = safeOrigin(env.SUPABASE_URL, false);
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { url, key } : null;
}

function dbHeaders(key: string) {
  return { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" };
}

function hash(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

export async function handleSaveReport(request: Request, deps: Dependencies): Promise<Response> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return reply(415, "Send a JSON report.");
  }
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return reply(403, "Request not allowed.");
  let input: z.infer<typeof leadRequestSchema>;
  try {
    const parsed = leadRequestSchema.safeParse(await readReportJson(request));
    if (!parsed.success) return reply(400, "Check your email, workload and sharing consent.");
    input = parsed.data;
  } catch (error) {
    return error instanceof RangeError ? reply(413, "Report request is too large.")
      : reply(400, "Report request could not be read.");
  }

  const db = databaseConfig(deps.env);
  const base = appOrigin(deps.env);
  const ip = reportClientIp(request, deps.env);
  const secret = deps.env.REPORT_HASH_SECRET;
  const resendKey = deps.env.RESEND_API_KEY;
  const from = deps.env.RESEND_FROM_EMAIL;
  if (!db || !base || !ip || !secret || Buffer.byteLength(secret) < 32 || !resendKey || !from) {
    // Return setting names only. Never return credential values or request IPs.
    const issues = [
      !base && "APP_URL",
      !safeOrigin(deps.env.SUPABASE_URL, false) && "SUPABASE_URL",
      !deps.env.SUPABASE_SERVICE_ROLE_KEY && "SUPABASE_SERVICE_ROLE_KEY",
      (!secret || Buffer.byteLength(secret) < 32) && "REPORT_HASH_SECRET",
      !resendKey && "RESEND_API_KEY",
      !from && "RESEND_FROM_EMAIL",
      !ip && "Vercel client IP",
    ].filter((issue): issue is string => Boolean(issue));
    return reply(503, "Report setup needs attention (" + issues.join(", ") +
      "). Your estimate remains available here.");
  }

  let snapshot: PublicSnapshot;
  try {
    snapshot = createPublicSnapshot(input.workloads);
    if ((input.interest === "call" && snapshot.estimate.monthlySavings <= 1000) ||
        (input.interest === "price-alert" && snapshot.estimate.monthlySavings >= 50)) {
      return reply(400, "The selected follow-up does not match this estimate.");
    }
    if (Buffer.byteLength(JSON.stringify(snapshot)) > 70000) {
      return reply(413, "This report is too large to save. Use fewer workload lines.");
    }
  } catch {
    return reply(400, "The workload could not be verified.");
  }

  const slug = randomBytes(24).toString("base64url");
  const reportUrl = base + "/reports/" + slug;
  try {
    const guard = await deps.fetcher(db.url + "/rest/v1/rpc/create_cost_report", {
      method: "POST", headers: dbHeaders(db.key), cache: "no-store",
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        p_slug: slug, p_snapshot: snapshot, p_email: input.email,
        p_company: input.company || null, p_role: input.role || null,
        p_spend_band: input.spendBand ?? null, p_interest: input.interest,
        p_ip_hash: hash("ip:" + ip, secret),
        p_email_hash: hash("email:" + input.email, secret),
      }),
    });
    if (!guard.ok) return reply(503, "Report storage is unavailable. Try again later.");
    const decision = guardSchema.safeParse(await guard.json());
    if (!decision.success) return reply(503, "Report storage is unavailable. Try again later.");
    if (!decision.data.allowed) {
      return decision.data.reason === "rate"
        ? reply(429, "Report or email limit reached. Try again tomorrow.")
        : reply(503, "Report storage is unavailable. Try again later.");
    }
  } catch {
    return reply(503, "Report storage could not be confirmed. Try again later.");
  }

  // The report exists even if the email provider times out. Return its link in either case.
  let emailSent = false;
  try {
    const response = await deps.fetcher("https://api.resend.com/emails", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: "Bearer " + resendKey, "Content-Type": "application/json",
        "Idempotency-Key": "costellume-report-" + slug,
      },
      body: JSON.stringify({
        from, to: [input.email], subject: "Your Costellume cost report",
        text: "Your cost report is ready:\n\n" + reportUrl +
          "\n\nAnyone with this link can view the workload and estimate.",
      }),
    });
    emailSent = response.ok;
  } catch {
    // A timeout can occur after delivery, so report the result as unconfirmed.
  }
  try {
    await deps.fetcher(db.url + "/rest/v1/cost_report_leads?report_slug=eq." + slug, {
      method: "PATCH", headers: { ...dbHeaders(db.key), Prefer: "return=minimal" },
      body: JSON.stringify({ email_status: emailSent ? "sent" : "unconfirmed" }),
      signal: AbortSignal.timeout(3000), cache: "no-store",
    });
  } catch {
    // Delivery status is best effort; the saved link remains available.
  }
  return Response.json({ reportUrl, emailSent }, {
    status: 201, headers: { "Cache-Control": "no-store" },
  });
}

export async function loadPublicReport(
  slug: string, deps: Dependencies,
): Promise<{ status: "found"; snapshot: PublicSnapshot } | { status: "missing" | "unavailable" }> {
  if (!reportSlugSchema.safeParse(slug).success) return { status: "missing" };
  const db = databaseConfig(deps.env);
  if (!db) return { status: "unavailable" };
  try {
    const response = await deps.fetcher(
      db.url + "/rest/v1/cost_reports?select=snapshot&slug=eq." + slug + "&limit=1",
      { headers: dbHeaders(db.key), signal: AbortSignal.timeout(5000), cache: "no-store" },
    );
    if (!response.ok) return { status: "unavailable" };
    const rows = z.array(z.object({ snapshot: publicSnapshotSchema })).max(1).safeParse(await response.json());
    if (!rows.success) return { status: "unavailable" };
    return rows.data[0] ? { status: "found", snapshot: rows.data[0].snapshot } : { status: "missing" };
  } catch {
    return { status: "unavailable" };
  }
}

export const reportDependencies = (): Dependencies => ({ env: process.env, fetcher: fetch });
