import { describe, expect, it, vi } from "vitest";

import { createHealthHandler } from "@/app/health/route";
import { createRequestGate } from "@/src/request-gate";

function requestGate(maxRequests = 100) {
  return createRequestGate({
    maxRequests,
    windowMs: 60_000,
    maxConcurrent: 1,
    now: () => 1_000,
  });
}

describe("GET /health", () => {
  it("returns proxy egress evidence with caching disabled", async () => {
    const checkEgress = vi.fn().mockResolvedValue("203.0.113.8");
    const response = await createHealthHandler(checkEgress, requestGate())();

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    await expect(response.json()).resolves.toEqual({
      status: "ok",
      egress_ip: "203.0.113.8",
    });
    expect(checkEgress).toHaveBeenCalledOnce();
  });

  it.each(["", "   ", "not-an-ip"])(
    "rejects a malformed IP value %p",
    async (ip) => {
    const response = await createHealthHandler(
      vi.fn().mockResolvedValue(ip),
      requestGate(),
    )();

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      error: {
        code: "proxy_unavailable",
        message: "Proxy egress check failed",
      },
    });
    },
  );

  it("does not leak credentials or upstream details on failure", async () => {
    const response = await createHealthHandler(
      vi.fn().mockRejectedValue(
        new Error("http://proxy-user:proxy-password@proxy.example"),
      ),
      requestGate(),
    )();
    const body = await response.text();

    expect(response.status).toBe(503);
    expect(body).toBe(
      JSON.stringify({
        error: {
          code: "proxy_unavailable",
          message: "Proxy egress check failed",
        },
      }),
    );
    expect(body).not.toContain("proxy-user");
    expect(body).not.toContain("proxy-password");
  });

  it("rate limits proxy health calls", async () => {
    const checkEgress = vi.fn().mockResolvedValue("203.0.113.8");
    const handler = createHealthHandler(checkEgress, requestGate(1));

    expect((await handler()).status).toBe(200);
    const limited = await handler();

    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("60");
    expect(checkEgress).toHaveBeenCalledOnce();
  });
});
