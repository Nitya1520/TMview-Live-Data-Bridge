import { describe, expect, it, vi } from "vitest";

import { createHealthHandler } from "@/app/health/route";

describe("GET /health", () => {
  it("returns proxy egress evidence with caching disabled", async () => {
    const checkEgress = vi.fn().mockResolvedValue("203.0.113.8");
    const response = await createHealthHandler(checkEgress)();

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
});
