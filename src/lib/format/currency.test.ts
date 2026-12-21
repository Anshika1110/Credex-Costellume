import { describe, expect, it } from "vitest";
import { formatUsd } from "./currency";

describe("USD formatting", () => {
  it("rounds estimates to cents without changing the underlying value", () => {
    expect(formatUsd(12.896)).toBe("$12.90");
    expect(formatUsd(9781.248)).toBe("$9,781.25");
    expect(formatUsd(0)).toBe("$0.00");
  });

  it("shows positive amounts below one cent without implying they are zero", () => {
    expect(formatUsd(0.003)).toBe("<$0.01");
    expect(formatUsd(0.01)).toBe("$0.01");
  });
});
