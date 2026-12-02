import { describe, expect, it, vi } from "vitest";

import {
  normalizeTrademark,
  parseSearchParams,
  SearchInputError,
  searchTmview,
} from "@/src/tmview";

describe("parseSearchParams", () => {
  it("trims the query and defaults page to one", () => {
    expect(parseSearchParams("https://bridge.example/search?q=%20Nike%20")).toEqual({
      query: "Nike",
      page: 1,
    });
  });

  it("preserves valid Unicode", () => {
    expect(
      parseSearchParams("https://bridge.example/search?q=%E8%80%90%E5%85%8B&page=2"),
    ).toEqual({ query: "耐克", page: 2 });
  });

  it.each([
    ["https://bridge.example/search", "invalid_query"],
    ["https://bridge.example/search?q=%20%20", "invalid_query"],
    [`https://bridge.example/search?q=${"x".repeat(201)}`, "invalid_query"],
    ["https://bridge.example/search?q=nike&page=0", "invalid_page"],
    ["https://bridge.example/search?q=nike&page=-1", "invalid_page"],
    ["https://bridge.example/search?q=nike&page=1.5", "invalid_page"],
    ["https://bridge.example/search?q=nike&page=abc", "invalid_page"],
    ["https://bridge.example/search?q=nike&page=10001", "invalid_page"],
  ])("rejects invalid input in %s", (url, code) => {
    try {
      parseSearchParams(url);
      throw new Error("expected validation to fail");
    } catch (error) {
      expect(error).toBeInstanceOf(SearchInputError);
      expect((error as SearchInputError).code).toBe(code);
    }
  });
});

describe("normalizeTrademark", () => {
  it("maps all assignment fields and encodes the source URL", () => {
    expect(
      normalizeTrademark({
        tmName: "NIKE 鞋",
        tmOffice: "CN",
        tradeMarkStatus: "Registered",
        applicationNumber: "12/34",
        niceClass: [25, "35", "bad"],
        applicantName: ["First applicant", "Second applicant"],
        applicationDate: "2024-02-03T12:00:00.000Z",
        ST13: "CN/12 34",
      }),
    ).toEqual({
      name: "NIKE 鞋",
      office: "CN",
      status: "Registered",
      application_number: "12/34",
      nice_classes: [25, 35],
      applicant: "First applicant",
      application_date: "2024-02-03T12:00:00.000Z",
      st13: "CN/12 34",
      source_url:
        "https://www.tmdn.org/tmdsview-cdc/trademark/data/CN%2F12%2034",
    });
  });

  it("uses safe empty values for optional upstream fields", () => {
    expect(normalizeTrademark({ ST13: "BR123" })).toEqual({
      name: "",
      office: "",
      status: "",
      application_number: "",
      nice_classes: [],
      applicant: "",
      application_date: "",
      st13: "BR123",
      source_url: "https://www.tmdn.org/tmdsview-cdc/trademark/data/BR123",
    });
  });

  it("rejects rows without an ST13 identifier", () => {
    expect(() => normalizeTrademark({ tmName: "Broken" })).toThrow(
      "TMview returned an invalid trademark row",
    );
  });
});

describe("searchTmview", () => {
  it("makes one reduced live request and returns the exact response contract", async () => {
    const fetchJson = vi.fn().mockResolvedValue({
      page: 2,
      totalPages: 4,
      totalResults: 91,
      tradeMarks: [
        {
          ST13: "CR500002002000163",
          tmName: "NIKE",
          tmOffice: "CR",
          tradeMarkStatus: "Registered",
          applicationNumber: "2002-000163",
          niceClass: [9],
          applicantName: ["NIKE INNOVATE C.V."],
          applicationDate: "2002-01-10T12:00:00.000Z",
        },
      ],
    });
    const sleep = vi.fn().mockResolvedValue(undefined);

    const response = await searchTmview(
      { query: "nike", page: 2 },
      {
        fetchJson,
        getEgressIp: vi.fn().mockResolvedValue("203.0.113.8"),
        sleep,
        now: () => new Date("2026-12-02T08:00:00.000Z"),
        politeDelayMs: 250,
      },
    );

    expect(sleep).toHaveBeenCalledOnce();
    expect(sleep).toHaveBeenCalledWith(250);
    expect(fetchJson).toHaveBeenCalledOnce();
    expect(fetchJson).toHaveBeenCalledWith(
      "https://www.tmdn.org/tmview/api/search/results?translate=true",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Accept: "application/json",
          "Content-Type": "application/json; charset=utf-8",
          Origin: "https://www.tmdn.org",
        }),
      }),
    );
    expect(JSON.parse(fetchJson.mock.calls[0][1].body)).toEqual({
      page: "2",
      pageSize: "30",
      criteria: "C",
      basicSearch: "nike",
      fields: [
        "ST13",
        "tmName",
        "tmOffice",
        "applicationNumber",
        "applicationDate",
        "tradeMarkStatus",
        "niceClass",
        "applicantName",
      ],
    });
    expect(response).toEqual({
      query: "nike",
      page: 2,
      total_results: 91,
      count: 1,
      results: [
        expect.objectContaining({
          name: "NIKE",
          st13: "CR500002002000163",
        }),
      ],
      egress_ip: "203.0.113.8",
      fetched_live_at: "2026-12-02T08:00:00.000Z",
    });
  });

  it.each([
    null,
    {},
    { totalResults: 1, tradeMarks: "wrong" },
    { totalResults: "1", tradeMarks: [] },
  ])("rejects malformed upstream data %#", async (upstream) => {
    await expect(
      searchTmview(
        { query: "nike", page: 1 },
        {
          fetchJson: vi.fn().mockResolvedValue(upstream),
          getEgressIp: vi.fn().mockResolvedValue("203.0.113.8"),
          sleep: vi.fn().mockResolvedValue(undefined),
          now: () => new Date(),
          politeDelayMs: 0,
        },
      ),
    ).rejects.toThrow("TMview returned an invalid response");
  });
});
