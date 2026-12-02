import { describe, expect, it } from "vitest";

import { requireEgressIp } from "@/src/runtime";

describe("requireEgressIp", () => {
  it("accepts validated IP evidence from either supported response shape", () => {
    expect(requireEgressIp({ ip: "203.0.113.8" })).toBe("203.0.113.8");
    expect(requireEgressIp({ origin: "2001:db8::1" })).toBe("2001:db8::1");
  });

  it("rejects missing or invalid IP evidence", () => {
    expect(() => requireEgressIp({ origin: "not-an-ip" })).toThrow(
      "IP echo returned an invalid response",
    );
  });
});
