export interface RequestGate {
  run<T>(operation: () => Promise<T>): Promise<T>;
}

interface RequestGateOptions {
  readonly maxRequests: number;
  readonly windowMs: number;
  readonly maxConcurrent: number;
  readonly now?: () => number;
}

export class RequestLimitError extends Error {
  constructor(readonly retryAfterSeconds: number) {
    super("Live request limit reached");
    this.name = "RequestLimitError";
  }
}

export function createRequestGate({
  maxRequests,
  windowMs,
  maxConcurrent,
  now = Date.now,
}: RequestGateOptions): RequestGate {
  let windowStartedAt = now();
  let acceptedRequests = 0;
  let activeRequests = 0;

  return {
    async run<T>(operation: () => Promise<T>): Promise<T> {
      const currentTime = now();
      if (currentTime - windowStartedAt >= windowMs) {
        windowStartedAt = currentTime;
        acceptedRequests = 0;
      }
      if (activeRequests >= maxConcurrent) throw new RequestLimitError(1);
      if (acceptedRequests >= maxRequests) {
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((windowStartedAt + windowMs - currentTime) / 1_000),
        );
        throw new RequestLimitError(retryAfterSeconds);
      }

      acceptedRequests += 1;
      activeRequests += 1;
      try {
        return await operation();
      } finally {
        activeRequests -= 1;
      }
    },
  };
}

export const liveRequestGate = createRequestGate({
  maxRequests: 10,
  windowMs: 60_000,
  maxConcurrent: 1,
});
