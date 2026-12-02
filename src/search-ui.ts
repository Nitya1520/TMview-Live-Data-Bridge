import type { SearchResponse, SearchResult } from "@/src/tmview";

export type SearchRequest = (input: string) => Promise<Response>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function isSearchResult(value: unknown): value is SearchResult {
  if (!isRecord(value)) return false;

  return (
    typeof value.name === "string" &&
    typeof value.office === "string" &&
    typeof value.status === "string" &&
    typeof value.application_number === "string" &&
    Array.isArray(value.nice_classes) &&
    value.nice_classes.every((item) => typeof item === "number") &&
    typeof value.applicant === "string" &&
    typeof value.application_date === "string" &&
    typeof value.st13 === "string" &&
    typeof value.source_url === "string"
  );
}

function isSearchResponse(
  value: unknown,
  query: string,
  page: number,
): value is SearchResponse {
  if (!isRecord(value)) return false;

  return (
    value.query === query.trim() &&
    value.page === page &&
    Number.isInteger(value.page) &&
    page >= 1 &&
    page <= 10_000 &&
    Number.isInteger(value.total_results) &&
    (value.total_results as number) >= 0 &&
    Number.isInteger(value.count) &&
    (value.count as number) >= 0 &&
    (value.count as number) <= 30 &&
    Array.isArray(value.results) &&
    value.count === value.results.length &&
    (value.total_results as number) >= value.results.length &&
    value.results.every(isSearchResult) &&
    typeof value.egress_ip === "string" &&
    value.egress_ip.length > 0 &&
    typeof value.fetched_live_at === "string" &&
    !Number.isNaN(Date.parse(value.fetched_live_at))
  );
}

function publicErrorMessage(value: unknown): string | undefined {
  if (!isRecord(value) || !isRecord(value.error)) return undefined;
  return typeof value.error.message === "string"
    ? value.error.message
    : undefined;
}

export async function fetchLiveSearch(
  query: string,
  page: number,
  request: SearchRequest = fetch,
): Promise<SearchResponse> {
  const params = new URLSearchParams({ q: query, page: String(page) });

  let response: Response;
  try {
    response = await request(`/search?${params}`);
  } catch {
    throw new Error("Search request failed");
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error(
      response.ok ? "Search returned an invalid response" : "Search failed",
    );
  }

  if (!response.ok) {
    throw new Error(publicErrorMessage(payload) ?? "Search failed");
  }
  if (!isSearchResponse(payload, query, page)) {
    throw new Error("Search returned an invalid response");
  }
  return payload;
}

export function createExclusiveSearchRunner() {
  let active = false;

  return async (operation: () => Promise<void>): Promise<boolean> => {
    if (active) return false;
    active = true;
    try {
      await operation();
      return true;
    } finally {
      active = false;
    }
  };
}

export function searchResultMessage(response: SearchResponse): string {
  if (response.count === 0) {
    return `No trademarks matched page ${response.page}.`;
  }
  const noun = response.count === 1 ? "result" : "results";
  return `Showing ${response.count} ${noun} on page ${response.page} from ${response.total_results} total matches.`;
}
