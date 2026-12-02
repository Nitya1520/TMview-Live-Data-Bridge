import {
  ProxyAgent,
  request as undiciRequest,
  type Dispatcher,
} from "undici";

export interface ProxySelection {
  readonly dispatcher: Dispatcher;
  readonly slot: number;
}

export interface ProxyPool {
  next(): ProxySelection;
}

export type ProxySource = ProxyPool | ProxySelection;

interface ProxyResponse {
  readonly statusCode: number;
  readonly body: { text(): Promise<string> };
}

export type ProxyRequest = (
  input: string,
  init: UndiciRequestOptions,
) => Promise<ProxyResponse>;

type UndiciRequestOptions = NonNullable<
  Parameters<typeof undiciRequest>[1]
>;

export class UpstreamRequestError extends Error {
  constructor(message = "Upstream request failed") {
    super(message);
    this.name = "UpstreamRequestError";
  }
}

export class UpstreamTimeoutError extends UpstreamRequestError {
  constructor(message = "Upstream request timed out") {
    super(message);
    this.name = "UpstreamTimeoutError";
  }
}

export function createProxyPool(urls: readonly URL[]): ProxyPool {
  if (urls.length === 0) throw new Error("No proxy endpoints configured");

  const dispatchers = urls.map((url) => new ProxyAgent(url.toString()));
  let cursor = 0;

  return {
    next() {
      const slot = cursor;
      cursor = (cursor + 1) % dispatchers.length;
      return { dispatcher: dispatchers[slot], slot };
    },
  };
}

export async function proxiedJson<T>(
  input: string,
  init: Omit<UndiciRequestOptions, "dispatcher" | "signal">,
  proxy: ProxySource,
  timeoutMs: number,
  request: ProxyRequest = undiciRequest as ProxyRequest,
): Promise<T> {
  const { dispatcher } = "next" in proxy ? proxy.next() : proxy;

  try {
    const response = await request(input, {
      ...init,
      dispatcher,
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw new UpstreamRequestError(
        `Upstream request failed with status ${response.statusCode}`,
      );
    }

    const body = await response.body.text();
    try {
      return JSON.parse(body) as T;
    } catch {
      throw new UpstreamRequestError("Upstream returned invalid JSON");
    }
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "TimeoutError" || error.name === "AbortError") {
        throw new UpstreamTimeoutError();
      }
      if (error instanceof UpstreamRequestError) throw error;
    }
    throw new UpstreamRequestError();
  }
}
