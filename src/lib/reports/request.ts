import { isIP } from "node:net";
import { readLimitedJson } from "../http/json";

export const MAX_REPORT_BODY_BYTES = 48_000;

export function reportClientIp(request: Request, env: NodeJS.ProcessEnv): string | null {
  if (env.NODE_ENV === "development" || env.NODE_ENV === "test") return "127.0.0.1";
  if (env.VERCEL !== "1") return null;
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  return ip && isIP(ip) ? ip : null;
}

export function readReportJson(request: Request): Promise<unknown> {
  return readLimitedJson(request, MAX_REPORT_BODY_BYTES);
}
