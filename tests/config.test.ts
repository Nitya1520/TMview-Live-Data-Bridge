import { describe, expect, it } from "vitest";

import { loadConfig } from "@/src/config";

describe("loadConfig", () => {
  it.each([undefined, "", "   ", ",,"])(
    "fails closed when both credential modes are absent and PROXY_URLS is %p",
    (proxyUrls) => {
      expect(() => loadConfig({ PROXY_URLS: proxyUrls })).toThrow(
        "SCRAPER_API_KEY or PROXY_URLS must be configured",
      );
    },
  );

  it("accepts a ScraperAPI key without legacy proxy URLs", () => {
    const config = loadConfig({ SCRAPER_API_KEY: "test-api-key" });

    expect(config.scraperApiKey).toBe("test-api-key");
    expect(config.proxyUrls).toEqual([]);
  });

  it("retains ScraperAPI as the preferred mode when legacy proxies coexist", () => {
    const config = loadConfig({
      SCRAPER_API_KEY: "test-api-key",
      PROXY_URLS: "http://legacy.example:8080",
    });

    expect(config.scraperApiKey).toBe("test-api-key");
    expect(config.proxyUrls).toEqual([]);
  });

  it("ignores an unused malformed legacy proxy when ScraperAPI is selected", () => {
    const config = loadConfig({
      SCRAPER_API_KEY: "test-api-key",
      PROXY_URLS: "socks5://stale.example:1080",
    });

    expect(config.scraperApiKey).toBe("test-api-key");
    expect(config.proxyUrls).toEqual([]);
  });

  it.each(["not-a-url", "socks5://user:secret@proxy.example:1080"])(
    "rejects malformed or unsupported proxy value %p without echoing it",
    (proxyUrls) => {
      let message = "";

      try {
        loadConfig({ PROXY_URLS: proxyUrls });
      } catch (error) {
        message = (error as Error).message;
      }

      expect(message).toBe("PROXY_URLS contains an invalid proxy URL");
      expect(message).not.toContain("secret");
      expect(message).not.toContain(proxyUrls);
    },
  );

  it("accepts multiple HTTP(S) proxies and applies safe defaults", () => {
    const config = loadConfig({
      PROXY_URLS:
        "http://first.example:8080, https://user:password@second.example:8443",
    });

    expect(config.proxyUrls.map(String)).toEqual([
      "http://first.example:8080/",
      "https://user:password@second.example:8443/",
    ]);
    expect(config.outboundTimeoutMs).toBe(12_000);
    expect(config.politeDelayMs).toBe(250);
    expect(config.ipEchoUrl).toBe("https://httpbin.org/ip");
  });

  it("accepts explicit non-secret settings", () => {
    const config = loadConfig({
      PROXY_URLS: "http://proxy.example:8080",
      OUTBOUND_TIMEOUT_MS: "5000",
      POLITE_DELAY_MS: "0",
      IP_ECHO_URL: "https://ifconfig.me/ip",
    });

    expect(config.outboundTimeoutMs).toBe(5_000);
    expect(config.politeDelayMs).toBe(0);
    expect(config.ipEchoUrl).toBe("https://ifconfig.me/ip");
  });

  it.each([
    ["OUTBOUND_TIMEOUT_MS", "0", "positive"],
    ["OUTBOUND_TIMEOUT_MS", "1.5", "positive"],
    ["POLITE_DELAY_MS", "-1", "non-negative"],
    ["POLITE_DELAY_MS", "NaN", "non-negative"],
  ])("rejects invalid %s", (name, value, qualifier) => {
    expect(() =>
      loadConfig({ PROXY_URLS: "http://proxy.example", [name]: value }),
    ).toThrow(`${name} must be a ${qualifier} integer`);
  });
});
