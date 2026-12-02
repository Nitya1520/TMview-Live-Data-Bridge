import { describe, expect, it, vi } from "vitest";

import {
  createProxyPool,
  createScraperApiPool,
  proxiedJson,
  type ProxyRequest,
} from "@/src/proxy-client";

const urls = [
  new URL("http://first.example:8080"),
  new URL("http://second.example:8080"),
];

describe("createProxyPool", () => {
  it("selects configured proxies in deterministic round-robin order", () => {
    const pool = createProxyPool(urls);

    expect([pool.next().slot, pool.next().slot, pool.next().slot]).toEqual([
      0, 1, 0,
    ]);
  });

  it("supports a provider-managed rotating gateway as one proxy", () => {
    const pool = createProxyPool([urls[0]]);

    expect([pool.next().slot, pool.next().slot]).toEqual([0, 0]);
  });

  it("rejects an empty pool", () => {
    expect(() => createProxyPool([])).toThrow("No proxy endpoints configured");
  });
});

describe("proxiedJson", () => {
  it("routes POST JSON through the bounded ScraperAPI HTTPS endpoint", async () => {
    const request = vi.fn<ProxyRequest>().mockResolvedValue({
      statusCode: 200,
      body: { text: async () => '{"ok":true}' },
    });
    const selection = createScraperApiPool("test-secret-key").next();
    const init = {
      method: "POST" as const,
      headers: { Accept: "application/json", Origin: "https://www.tmdn.org" },
      body: '{"query":"nike"}',
    };

    await expect(
      proxiedJson(
        "https://target.example/search?translate=true",
        init,
        selection,
        1_000,
        request,
      ),
    ).resolves.toEqual({ ok: true });

    const [calledUrl, calledInit] = request.mock.calls[0];
    const url = new URL(calledUrl);
    expect(`${url.origin}${url.pathname}`).toBe("https://api.scraperapi.com/");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      api_key: "test-secret-key",
      premium: "true",
      max_cost: "10",
      keep_headers: "true",
      url: "https://target.example/search?translate=true",
    });
    expect(calledInit).toEqual(
      expect.objectContaining({
        ...init,
        signal: expect.any(AbortSignal),
      }),
    );
    expect(calledInit).not.toHaveProperty("dispatcher");
  });

  it("uses the selected proxy dispatcher", async () => {
    const pool = createProxyPool([urls[0]]);
    const selected = pool.next();
    const request = vi.fn<ProxyRequest>().mockResolvedValue({
      statusCode: 200,
      body: { text: async () => '{"ok":true}' },
    });

    await expect(
      proxiedJson("https://upstream.example", {}, {
        next: () => selected,
      }, 1_000, request),
    ).resolves.toEqual({ ok: true });

    expect(request).toHaveBeenCalledWith(
      "https://upstream.example",
      expect.objectContaining({
        dispatcher: selected.kind === "http" ? selected.dispatcher : undefined,
      }),
    );
  });

  it("rejects malformed JSON with a stable public-safe error", async () => {
    const request = vi.fn<ProxyRequest>().mockResolvedValue({
      statusCode: 200,
      body: { text: async () => "not json" },
    });

    await expect(
      proxiedJson(
        "https://upstream.example",
        {},
        createProxyPool([urls[0]]),
        1_000,
        request,
      ),
    ).rejects.toThrow("Upstream returned invalid JSON");
  });

  it("maps timeout failures without leaking proxy credentials", async () => {
    const secretProxy = new URL(
      "http://proxy-user:proxy-password@proxy.example:8080",
    );
    const timeout = Object.assign(new Error(String(secretProxy)), {
      name: "TimeoutError",
    });
    const request = vi.fn<ProxyRequest>().mockRejectedValue(timeout);

    let message = "";
    try {
      await proxiedJson(
        "https://upstream.example",
        {},
        createProxyPool([secretProxy]),
        1,
        request,
      );
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toBe("Upstream request timed out");
    expect(message).not.toContain("proxy-user");
    expect(message).not.toContain("proxy-password");
  });

  it("rejects non-success status without returning the upstream body", async () => {
    const request = vi.fn<ProxyRequest>().mockResolvedValue({
      statusCode: 502,
      body: { text: async () => "secret upstream details" },
    });

    await expect(
      proxiedJson(
        "https://upstream.example",
        {},
        createProxyPool([urls[0]]),
        1_000,
        request,
      ),
    ).rejects.toThrow("Upstream request failed with status 502");
  });
});
