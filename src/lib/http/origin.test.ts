import { describe, expect, it } from "vitest";
import { isSameOrigin } from "./origin";

function request(origin: string, host: string, forwardedProto?: string) {
  return new Request("http://localhost:3000/api/estimate", {
    headers: { origin, host, ...(forwardedProto ? { "x-forwarded-proto": forwardedProto } : {}) },
  });
}

describe("same-origin checks", () => {
  it("accepts the actual loopback host when Next normalizes the URL", () => {
    expect(isSameOrigin(request("http://127.0.0.1:3000", "127.0.0.1:3000"))).toBe(true);
  });
  it("rejects different hosts, schemes and malformed origins", () => {
    expect(isSameOrigin(request("https://evil.example", "localhost:3000"))).toBe(false);
    expect(isSameOrigin(request("https://localhost:3000", "localhost:3000"), {})).toBe(false);
    expect(isSameOrigin(request("null", "localhost:3000"))).toBe(false);
    expect(isSameOrigin(request("http://localhost:3000", "localhost:3000@evil.example"))).toBe(false);
  });
  it("accepts HTTPS termination on Vercel only", () => {
    const req = request("https://costellume.example", "costellume.example", "https");
    expect(isSameOrigin(req, { VERCEL: "1" })).toBe(true);
    expect(isSameOrigin(req, {})).toBe(false);
  });
});
