import { isIP } from "node:net";

export const MAX_REPORT_BODY_BYTES = 48_000;

export function reportClientIp(request: Request, env: NodeJS.ProcessEnv): string | null {
  if (env.NODE_ENV === "development" || env.NODE_ENV === "test") return "127.0.0.1";
  if (env.VERCEL !== "1") return null;
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  return ip && isIP(ip) ? ip : null;
}

export async function readReportJson(request: Request): Promise<unknown> {
  const length = request.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > MAX_REPORT_BODY_BYTES)) {
    throw new RangeError("Request too large.");
  }
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError("Missing body.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_REPORT_BODY_BYTES) {
      await reader.cancel();
      throw new RangeError("Request too large.");
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
