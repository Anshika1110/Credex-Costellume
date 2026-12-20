/**
 * Next may normalize loopback URLs to localhost. Compare the browser's Origin
 * with the actual Host header when present, retaining the request's scheme.
 * Vercel terminates TLS before the application receives the request.
 */
export function isSameOrigin(request: Request, env: Record<string, string | undefined> = process.env): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const supplied = new URL(origin);
    if (origin !== supplied.origin || !["http:", "https:"].includes(supplied.protocol)) return false;
    const target = new URL(request.url);
    const host = request.headers.get("host");
    if (!host) return origin === target.origin;
    if (/[\s/@?#,\\]/.test(host)) return false;
    const protocol = env.VERCEL === "1" && request.headers.get("x-forwarded-proto") === "https"
      ? "https:" : target.protocol;
    return origin === new URL(`${protocol}//${host}`).origin;
  } catch {
    return false;
  }
}
