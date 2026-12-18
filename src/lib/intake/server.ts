import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { z } from "zod";
import { INTAKE_PROMPT } from "./prompt";
import { intakeJsonSchema, intakeOutputSchema, intakeToDrafts } from "./schema";
import { MAX_DESCRIPTION_LENGTH } from "./constants";

const MAX_BODY_BYTES = 24_000;
const MAX_PROVIDER_BYTES = 24_000;
const MAX_OUTPUT_TOKENS = 2048;
const MODEL = "gpt-6-luna";

const requestSchema = z.object({
  description: z.string().trim().min(1).max(MAX_DESCRIPTION_LENGTH),
}).strict();

const reservationSchema = z.object({
  allowed: z.boolean(),
  reason: z.enum(["invalid", "budget", "rate"]).optional(),
  day: z.string().optional(),
});

const responseSchema = z.object({
  status: z.literal("completed"),
  output: z.array(z.object({
    type: z.string(),
    content: z.array(z.object({
      type: z.string(),
      text: z.string().optional(),
    }).passthrough()).optional(),
  }).passthrough()),
}).passthrough();

type Dependencies = {
  env: NodeJS.ProcessEnv;
  fetcher: typeof fetch;
};

function reply(status: number, message: string) {
  return Response.json({ error: message }, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

async function readLimitedJson(request: Request): Promise<unknown> {
  const length = request.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > MAX_BODY_BYTES)) {
    throw new RangeError("Request too large.");
  }
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError("Missing body.");
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new RangeError("Request too large.");
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function clientIp(request: Request, env: NodeJS.ProcessEnv): string | null {
  if (env.NODE_ENV === "development" || env.NODE_ENV === "test") return "127.0.0.1";
  if (env.VERCEL !== "1") return null;
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  return ip && isIP(ip) ? ip : null;
}

function configuration(env: NodeJS.ProcessEnv) {
  if (env.INTAKE_AI_ENABLED !== "true" || !env.OPENAI_API_KEY ||
      !env.SUPABASE_SERVICE_ROLE_KEY ||
      !env.INTAKE_IP_HASH_SECRET || Buffer.byteLength(env.INTAKE_IP_HASH_SECRET) < 32 ||
      !env.SUPABASE_URL) return null;
  try {
    const url = new URL(env.SUPABASE_URL);
    if (url.protocol !== "https:" || url.username || url.password ||
        url.search || url.hash || url.pathname !== "/") return null;
    return {
      openaiKey: env.OPENAI_API_KEY,
      serviceKey: env.SUPABASE_SERVICE_ROLE_KEY,
      hashSecret: env.INTAKE_IP_HASH_SECRET,
      supabaseUrl: url.origin,
    };
  } catch {
    return null;
  }
}

export function parseModelResponse(body: unknown) {
  const response = responseSchema.safeParse(body);
  if (!response.success) return null;
  const content = response.data.output
    .filter((item) => item.type === "message")
    .flatMap((item) => item.content ?? []);
  if (content.some((item) => item.type === "refusal")) return null;
  const texts = content.filter((item) => item.type === "output_text" && typeof item.text === "string");
  if (texts.length !== 1 || !texts[0].text || texts[0].text.length > 20_000) return null;
  try {
    const parsed = intakeOutputSchema.safeParse(JSON.parse(texts[0].text));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function handleIntake(request: Request, deps: Dependencies): Promise<Response> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return reply(415, "Send a JSON description.");
  }
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return reply(403, "This request is not allowed.");
  }
  let input: z.infer<typeof requestSchema>;
  try {
    const parsed = requestSchema.safeParse(await readLimitedJson(request));
    if (!parsed.success) return reply(400, "Enter a description of up to 4,000 characters.");
    input = parsed.data;
  } catch (error) {
    return error instanceof RangeError
      ? reply(413, "The description is too large.")
      : reply(400, "The description could not be read.");
  }

  const config = configuration(deps.env);
  const ip = clientIp(request, deps.env);
  if (!config || !ip) return reply(503, "AI intake is unavailable. You can use the manual form.");

  const payload = JSON.stringify({
    model: MODEL,
    instructions: INTAKE_PROMPT,
    input: [{ role: "user", content: [{ type: "input_text", text: input.description }] }],
    text: { format: { type: "json_schema", name: "workload_intake", strict: true, schema: intakeJsonSchema() } },
    reasoning: { effort: "none" },
    max_output_tokens: MAX_OUTPUT_TOKENS,
    service_tier: "default",
    store: false,
  });
  // Fixed $0.02 reservation covers this bounded text payload at the documented
  // standard model rates, including cache-write pricing and output tokens.
  if (Buffer.byteLength(payload) > MAX_PROVIDER_BYTES) {
    return reply(413, "The description is too large.");
  }

  try {
    const ipHash = createHmac("sha256", config.hashSecret).update(ip).digest("hex");
    const guard = await deps.fetcher(`${config.supabaseUrl}/rest/v1/rpc/reserve_intake_request`, {
      method: "POST",
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ p_ip_hash: ipHash }),
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (!guard.ok) return reply(503, "AI safety checks are unavailable. Use the manual form.");
    const reservation = reservationSchema.safeParse(await guard.json());
    if (!reservation.success) return reply(503, "AI safety checks are unavailable. Use the manual form.");
    if (!reservation.data.allowed) {
      return reservation.data.reason === "rate"
        ? reply(429, "AI intake rate limit reached. Try later or use the manual form.")
        : reply(503, "The daily AI budget is unavailable. Use the manual form.");
    }
    if (reservation.data.day !== new Date().toISOString().slice(0, 10)) {
      return reply(503, "The daily AI budget is updating. Try again shortly or use the manual form.");
    }

    const response = await deps.fetcher("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${config.openaiKey}`, "Content-Type": "application/json" },
      body: payload,
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
    });
    if (!response.ok) return reply(503, "AI extraction failed. Try again or use the manual form.");
    const output = parseModelResponse(await response.json());
    if (!output) return reply(422, "No usable workload was extracted. Edit the manual form.");
    return Response.json({ drafts: intakeToDrafts(output) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return reply(503, "AI intake is unavailable. You can use the manual form.");
  }
}
