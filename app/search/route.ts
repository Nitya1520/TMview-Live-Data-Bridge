import { errorResponse, jsonResponse } from "@/src/http";
import {
  proxiedJson,
  UpstreamTimeoutError,
  type ProxySelection,
} from "@/src/proxy-client";
import {
  liveRequestGate,
  RequestLimitError,
  type RequestGate,
} from "@/src/request-gate";
import { getEgressIp, getRuntime, type Runtime } from "@/src/runtime";
import {
  parseSearchParams,
  SearchInputError,
  searchTmview,
  type SearchInput,
  type SearchResponse,
  type TmviewRequestInit,
} from "@/src/tmview";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type SearchService = (input: SearchInput) => Promise<SearchResponse>;

interface LiveSearchDependencies {
  requestJson(
    input: string,
    init: TmviewRequestInit,
    proxy: ProxySelection,
    timeoutMs: number,
  ): Promise<unknown>;
  getEgressIp(runtime: Runtime, proxy: ProxySelection): Promise<string>;
  sleep(milliseconds: number): Promise<void>;
  now(): Date;
}

const defaultLiveSearchDependencies: LiveSearchDependencies = {
  requestJson: proxiedJson,
  getEgressIp,
  sleep: (milliseconds) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds)),
  now: () => new Date(),
};

export function createLiveSearch(
  runtime: Runtime,
  dependencies: LiveSearchDependencies = defaultLiveSearchDependencies,
): SearchService {
  return (input) => {
    const proxy = runtime.proxyPool.next();
    return searchTmview(input, {
      fetchJson: (url, init) =>
        dependencies.requestJson(
          url,
          init,
          proxy,
          runtime.config.outboundTimeoutMs,
        ),
      getEgressIp: () => dependencies.getEgressIp(runtime, proxy),
      sleep: dependencies.sleep,
      now: dependencies.now,
      politeDelayMs: runtime.config.politeDelayMs,
    });
  };
}

const liveSearch: SearchService = (input) => createLiveSearch(getRuntime())(input);

export function createSearchHandler(search: SearchService, gate: RequestGate) {
  return async function handler(request: Request): Promise<Response> {
    try {
      const input = parseSearchParams(request.url);
      return jsonResponse(await gate.run(() => search(input)));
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
      if (error instanceof RequestLimitError) {
        return errorResponse(429, "rate_limited", "Too many live requests", {
          "Retry-After": String(error.retryAfterSeconds),
        });
      }
      return errorResponse(
        502,
        "upstream_error",
        "The live upstream service is unavailable",
      );
    }
  };
}

export const GET = createSearchHandler(liveSearch, liveRequestGate);
