import { describe, expect, it, vi } from "vitest";

import {
  createLiveSearch,
  createSearchHandler,
} from "@/app/search/route";
import {
  UpstreamRequestError,
  UpstreamTimeoutError,
  type ProxySelection,
} from "@/src/proxy-client";
import type { SearchResponse } from "@/src/tmview";

const searchResponse: SearchResponse = {
  query: "nike",
  page: 1,
  total_results: 1,
  count: 1,
  results: [
    {
      name: "NIKE",
      office: "CR",
      status: "Registered",
      application_number: "2002-000163",
      nice_classes: [9],
      applicant: "NIKE INNOVATE C.V.",
      application_date: "2002-01-10T12:00:00.000Z",
      st13: "CR500002002000163",
      source_url:
        "https://www.tmdn.org/tmdsview-cdc/trademark/data/CR500002002000163",
    },
  ],
  egress_ip: "203.0.113.8",
  fetched_live_at: "2026-12-02T08:00:00.000Z",
};

describe("GET /search", () => {
  it("pins TMview and egress evidence to one rotating proxy per search", async () => {
    const selections = [
      { dispatcher: {} as ProxySelection["dispatcher"], slot: 0 },
      { dispatcher: {} as ProxySelection["dispatcher"], slot: 1 },
    ];
    const next = vi
      .fn()
      .mockReturnValueOnce(selections[0])
      .mockReturnValueOnce(selections[1]);
    const requestJson = vi.fn().mockResolvedValue({
      totalResults: 0,
      tradeMarks: [],
    });
    const getEgressIp = vi.fn().mockResolvedValue("203.0.113.8");
    const search = createLiveSearch(
      {
        config: {
          proxyUrls: [],
          outboundTimeoutMs: 1_000,
          politeDelayMs: 0,
          ipEchoUrl: "https://echo.example",
        },
        proxyPool: { next },
      },
      {
        requestJson,
        getEgressIp,
        sleep: vi.fn().mockResolvedValue(undefined),
        now: () => new Date("2026-12-02T08:00:00.000Z"),
      },
    );

    await search({ query: "nike", page: 1 });
    await search({ query: "adidas", page: 1 });

    expect(next).toHaveBeenCalledTimes(2);
    expect(requestJson.mock.calls.map((call) => call[2].slot)).toEqual([0, 1]);
    expect(getEgressIp.mock.calls.map((call) => call[1].slot)).toEqual([0, 1]);
  });

  it("returns the exact live response with caching disabled", async () => {
    const search = vi.fn().mockResolvedValue(searchResponse);
    const response = await createSearchHandler(search)(
      new Request("https://bridge.example/search?q=%20nike%20"),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("content-type")).toContain("application/json");
    await expect(response.json()).resolves.toEqual(searchResponse);
    expect(search).toHaveBeenCalledWith({ query: "nike", page: 1 });
  });

  it.each([
    ["https://bridge.example/search", "invalid_query"],
    ["https://bridge.example/search?q=nike&page=0", "invalid_page"],
    ["https://bridge.example/search?q=nike&page=1.5", "invalid_page"],
  ])("returns a deterministic 400 for %s", async (url, code) => {
    const search = vi.fn();
    const response = await createSearchHandler(search)(new Request(url));

    expect(response.status).toBe(400);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({
      error: { code, message: expect.any(String) },
    });
    expect(search).not.toHaveBeenCalled();
  });

  it("maps an upstream timeout to a generic 504", async () => {
    const search = vi
      .fn()
      .mockRejectedValue(new UpstreamTimeoutError("proxy-user:secret"));
    const response = await createSearchHandler(search)(
      new Request("https://bridge.example/search?q=nike"),
    );

    const body = JSON.stringify(await response.json());
    expect(response.status).toBe(504);
    expect(JSON.parse(body)).toEqual({
      error: {
        code: "upstream_timeout",
        message: "The live upstream request timed out",
      },
    });
    expect(body).not.toContain("secret");
  });

  it("maps every other upstream failure to a generic 502", async () => {
    const search = vi
      .fn()
      .mockRejectedValue(new UpstreamRequestError("upstream secret body"));
    const response = await createSearchHandler(search)(
      new Request("https://bridge.example/search?q=nike&page=2"),
    );
    const body = JSON.stringify(await response.json());

    expect(response.status).toBe(502);
    expect(body).toBe(
      JSON.stringify({
        error: {
          code: "upstream_error",
          message: "The live upstream service is unavailable",
        },
      }),
    );
    expect(body).not.toContain("secret");
  });
});
