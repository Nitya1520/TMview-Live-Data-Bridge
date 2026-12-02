const TMVIEW_SEARCH_URL =
  "https://www.tmdn.org/tmview/api/search/results?translate=true";
const TMVIEW_DETAIL_URL =
  "https://www.tmdn.org/tmdsview-cdc/trademark/data/";

export interface SearchInput {
  readonly query: string;
  readonly page: number;
}

export interface SearchResult {
  readonly name: string;
  readonly office: string;
  readonly status: string;
  readonly application_number: string;
  readonly nice_classes: number[];
  readonly applicant: string;
  readonly application_date: string;
  readonly st13: string;
  readonly source_url: string;
}

export interface SearchResponse {
  readonly query: string;
  readonly page: number;
  readonly total_results: number;
  readonly count: number;
  readonly results: SearchResult[];
  readonly egress_ip: string;
  readonly fetched_live_at: string;
}

interface SearchDependencies {
  fetchJson(input: string, init: TmviewRequestInit): Promise<unknown>;
  getEgressIp(): Promise<string>;
  sleep(milliseconds: number): Promise<void>;
  now(): Date;
  readonly politeDelayMs: number;
}

export interface TmviewRequestInit {
  readonly method: "POST";
  readonly headers: Readonly<Record<string, string>>;
  readonly body: string;
}

export class SearchInputError extends Error {
  constructor(
    readonly code: "invalid_query" | "invalid_page",
    message: string,
  ) {
    super(message);
    this.name = "SearchInputError";
  }
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function parseSearchParams(input: string | URL): SearchInput {
  const params = new URL(input).searchParams;
  const query = (params.get("q") ?? "").trim();
  if (query.length === 0 || query.length > 200) {
    throw new SearchInputError(
      "invalid_query",
      "q must contain between 1 and 200 characters",
    );
  }

  const rawPage = params.get("page");
  if (rawPage === null) return { query, page: 1 };
  if (!/^[1-9]\d*$/.test(rawPage)) {
    throw new SearchInputError(
      "invalid_page",
      "page must be an integer between 1 and 10000",
    );
  }

  const page = Number(rawPage);
  if (page > 10_000) {
    throw new SearchInputError(
      "invalid_page",
      "page must be an integer between 1 and 10000",
    );
  }
  return { query, page };
}

export function normalizeTrademark(raw: unknown): SearchResult {
  if (!raw || typeof raw !== "object") {
    throw new Error("TMview returned an invalid trademark row");
  }

  const row = raw as Record<string, unknown>;
  const st13 = stringValue(row.ST13);
  if (!st13) throw new Error("TMview returned an invalid trademark row");

  const niceClasses = Array.isArray(row.niceClass)
    ? row.niceClass
        .map(Number)
        .filter((value) => Number.isInteger(value) && value >= 1 && value <= 45)
    : [];
  const applicants = Array.isArray(row.applicantName)
    ? row.applicantName
    : [];

  return {
    name: stringValue(row.tmName),
    office: stringValue(row.tmOffice),
    status: stringValue(row.tradeMarkStatus),
    application_number: stringValue(row.applicationNumber),
    nice_classes: niceClasses,
    applicant: stringValue(applicants[0]),
    application_date: stringValue(row.applicationDate),
    st13,
    source_url: `${TMVIEW_DETAIL_URL}${encodeURIComponent(st13)}`,
  };
}

function normalizeResponse(raw: unknown): {
  totalResults: number;
  tradeMarks: unknown[];
} {
  if (!raw || typeof raw !== "object") {
    throw new Error("TMview returned an invalid response");
  }

  const response = raw as Record<string, unknown>;
  if (
    !Number.isSafeInteger(response.totalResults) ||
    (response.totalResults as number) < 0 ||
    !Array.isArray(response.tradeMarks)
  ) {
    throw new Error("TMview returned an invalid response");
  }

  return {
    totalResults: response.totalResults as number,
    tradeMarks: response.tradeMarks,
  };
}

export async function searchTmview(
  input: SearchInput,
  dependencies: SearchDependencies,
): Promise<SearchResponse> {
  await dependencies.sleep(dependencies.politeDelayMs);

  const raw = await dependencies.fetchJson(TMVIEW_SEARCH_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json; charset=utf-8",
      Origin: "https://www.tmdn.org",
      Referer: "https://www.tmdn.org/tmview/",
      "User-Agent": "TMview-Live-Data-Bridge/1.0",
    },
    body: JSON.stringify({
      page: String(input.page),
      pageSize: "30",
      criteria: "C",
      basicSearch: input.query,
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
    }),
  });
  const upstream = normalizeResponse(raw);
  const results = upstream.tradeMarks.map(normalizeTrademark);
  const egressIp = await dependencies.getEgressIp();
  if (!egressIp.trim()) throw new Error("IP echo returned an invalid response");

  return {
    query: input.query,
    page: input.page,
    total_results: upstream.totalResults,
    count: results.length,
    results,
    egress_ip: egressIp,
    fetched_live_at: dependencies.now().toISOString(),
  };
}
