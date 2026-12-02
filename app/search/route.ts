import { errorResponse, jsonResponse } from "@/src/http";
import {
  proxiedJson,
  UpstreamTimeoutError,
} from "@/src/proxy-client";
import { getEgressIp, getRuntime } from "@/src/runtime";
import {
  parseSearchParams,
  SearchInputError,
  searchTmview,
  type SearchInput,
  type SearchResponse,
} from "@/src/tmview";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type SearchService = (input: SearchInput) => Promise<SearchResponse>;

const liveSearch: SearchService = async (input) => {
  const runtime = getRuntime();
  return searchTmview(input, {
    fetchJson: (url, init) =>
      proxiedJson(
        url,
        init,
        runtime.proxyPool,
        runtime.config.outboundTimeoutMs,
      ),
    getEgressIp: () => getEgressIp(runtime),
    sleep: (milliseconds) =>
      new Promise((resolve) => setTimeout(resolve, milliseconds)),
    now: () => new Date(),
    politeDelayMs: runtime.config.politeDelayMs,
  });
};

export function createSearchHandler(search: SearchService) {
  return async function handler(request: Request): Promise<Response> {
    try {
      const input = parseSearchParams(request.url);
      return jsonResponse(await search(input));
    } catch (error) {
      if (error instanceof SearchInputError) {
        return errorResponse(400, error.code, error.message);
      }
      if (error instanceof UpstreamTimeoutError) {
        return errorResponse(
          504,
          "upstream_timeout",
          "The live upstream request timed out",
        );
      }
      return errorResponse(
        502,
        "upstream_error",
        "The live upstream service is unavailable",
      );
    }
  };
}

export const GET = createSearchHandler(liveSearch);
