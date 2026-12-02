import { describe, expect, it, vi } from "vitest";

import {
  createExclusiveSearchRunner,
  fetchLiveSearch,
  searchResultMessage,
  type SearchRequest,
} from "@/src/search-ui";
import type { SearchResponse } from "@/src/tmview";

type MutableSearchResponse = {
  -readonly [Key in keyof SearchResponse]: SearchResponse[Key];
};

const response: SearchResponse = {
  query: "nike air & co",
  page: 2,
  total_results: 31,
  count: 1,
  results: [
    {
      name: "NIKE AIR",
      office: "US",
      status: "Registered",
      application_number: "12345",
      nice_classes: [9, 25],
      applicant: "Nike, Inc.",
      application_date: "2024-01-02T00:00:00.000Z",
      st13: "US12345",
      source_url: "https://www.tmdn.org/example/US12345",
    },
  ],
  egress_ip: "203.0.113.8",
  fetched_live_at: "2026-12-02T10:37:10.615Z",
};

describe("fetchLiveSearch", () => {
  it("encodes the query once and returns a valid live response", async () => {
    const request = vi.fn<SearchRequest>().mockResolvedValue(
      Response.json(response),
    );

    await expect(fetchLiveSearch("nike air & co", 2, request)).resolves.toEqual(
      response,
    );
    expect(request).toHaveBeenCalledWith(
      "/search?q=nike+air+%26+co&page=2",
    );
  });

  it("surfaces the API's public rate-limit message", async () => {
    const request = vi.fn<SearchRequest>().mockResolvedValue(
      Response.json(
        {
          error: {
            code: "rate_limited",
            message: "Too many live requests",
          },
        },
        { status: 429 },
      ),
    );

    await expect(fetchLiveSearch("nike", 1, request)).rejects.toThrow(
      "Too many live requests",
    );
  });

  it("rejects malformed successful JSON with a stable UI error", async () => {
    const request = vi
      .fn<SearchRequest>()
      .mockResolvedValue(Response.json({ query: "nike", page: 1 }));

    await expect(fetchLiveSearch("nike", 1, request)).rejects.toThrow(
      "Search returned an invalid response",
    );
  });

  it("maps browser network failures to a stable UI error", async () => {
    const request = vi
      .fn<SearchRequest>()
      .mockRejectedValue(new Error("browser connection details"));

    await expect(fetchLiveSearch("nike", 1, request)).rejects.toThrow(
      "Search request failed",
    );
  });

  it.each([
    ["an unexpected page", (value: MutableSearchResponse) => (value.page = 3)],
    [
      "a negative total",
      (value: MutableSearchResponse) => (value.total_results = -1),
    ],
    [
      "an inconsistent count",
      (value: MutableSearchResponse) => (value.count = 2),
    ],
    [
      "an invalid timestamp",
      (value: MutableSearchResponse) =>
        (value.fetched_live_at = "not-a-date"),
    ],
  ])("rejects a success payload with %s", async (_name, mutate) => {
    const malformed = structuredClone(response) as MutableSearchResponse;
    mutate(malformed);
    const request = vi
      .fn<SearchRequest>()
      .mockResolvedValue(Response.json(malformed));

    await expect(fetchLiveSearch("nike air & co", 2, request)).rejects.toThrow(
      "Search returned an invalid response",
    );
  });
});

describe("createExclusiveSearchRunner", () => {
  it("rejects a concurrent operation and accepts another after release", async () => {
    let release = () => {};
    const firstOperation = new Promise<void>((resolve) => {
      release = resolve;
    });
    const runner = createExclusiveSearchRunner();
    const first = runner(() => firstOperation);

    await expect(runner(async () => {})).resolves.toBe(false);
    release();
    await expect(first).resolves.toBe(true);
    await expect(runner(async () => {})).resolves.toBe(true);
  });
});

describe("searchResultMessage", () => {
  it("announces populated and empty search results", () => {
    expect(searchResultMessage(response)).toBe(
      "Showing 1 result on page 2 from 31 total matches.",
    );
    expect(
      searchResultMessage({ ...response, count: 0, results: [] }),
    ).toBe("No trademarks matched page 2.");
  });
});
