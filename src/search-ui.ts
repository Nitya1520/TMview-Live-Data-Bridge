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

function isSearchResponse(value: unknown): value is SearchResponse {
  if (!isRecord(value)) return false;

  return (
    typeof value.query === "string" &&
    Number.isInteger(value.page) &&
    Number.isInteger(value.total_results) &&
    Number.isInteger(value.count) &&
    Array.isArray(value.results) &&
    value.results.every(isSearchResult) &&
    typeof value.egress_ip === "string" &&
    typeof value.fetched_live_at === "string"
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
  if (!isSearchResponse(payload)) {
    throw new Error("Search returned an invalid response");
  }
  return payload;
}
