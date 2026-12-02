# Architecture

## System

```text
Reviewer
   |
   v
Render Free HTTPS service
   +-- GET /              static shell + explicit client search UI
   +-- shared gate        10 accepted live calls/minute, 1 in flight
   +-- GET /health        gate -> ScraperAPI HTTPS -> IP echo
   `-- GET /search        validate -> gate -> delay -> ScraperAPI HTTPS -> TMview -> normalize
```

The application is one stateless Next.js service. It has no database, queue, cache, background job, or persistent filesystem dependency.

## Trust Boundaries

- Query parameters are untrusted and validated before outbound work.
- Environment configuration is untrusted and must fail closed when proxy settings are absent or malformed.
- TMview and IP-echo responses are untrusted and validated before returning public JSON.
- Proxy credentials and `SCRAPER_API_KEY` are secrets and must never enter Git, logs, errors, or responses.

## Runtime Boundaries

- `app/search/route.ts`: HTTP input/output only.
- `app/health/route.ts`: proxy readiness evidence only.
- `app/live-search.tsx`: click-only browser search state and result presentation.
- `src/search-ui.ts`: same-origin URL construction, public error handling, and response-shape guard.
- `src/config.ts`: environment validation.
- `src/proxy-client.ts`: ScraperAPI HTTPS rewriting plus legacy round-robin HTTP-proxy requests. The name avoids Next.js 16's reserved `proxy.ts` convention.
- `src/request-gate.ts`: one process-wide fixed-window and concurrency gate shared by both live routes.
- `src/runtime.ts`: one lazy process-local configuration and proxy pool shared by both live routes.
- `src/tmview.ts`: TMview request and result normalization.
- `src/http.ts`: stable public errors and response headers.

## Failure Behavior

- Missing or unavailable proxy: fail; never send directly.
- Invalid client input: `400` with stable error JSON.
- Invalid upstream response: controlled `502`.
- Upstream timeout: controlled `504`.
- IP-echo failure: `/health` returns `503`.
- Rate or concurrency limit reached: `429` with a whole-second `Retry-After` value.
- Live routes use `Cache-Control: no-store`.

## Request Flow

`/search` validates query parameters before consuming limiter capacity. A successful request enters the shared gate, selects one outbound provider, waits the configured polite delay, sends one reduced TMview POST, validates and normalizes the response, then obtains egress evidence through the same provider. ScraperAPI may choose a different residential exit for each provider request, so the reported IP proves the configured provider path rather than the exact TMview exit. No response is cached or persisted.

`/health` enters the same gate, makes only the proxied IP-echo request, and rejects values that are not valid IPv4 or IPv6 addresses. `SCRAPER_API_KEY` takes precedence when both credential modes exist; absent a key, the process-local legacy proxy pool remains available. The limiter is deliberately process-local because the zero-cost Blueprint runs one instance; a multi-instance deployment would require a shared external limiter.

The `/` page contains usage instructions and an interactive client component. It makes no request on load or input: only an explicit submit or pagination click calls the same-origin `/search` route. The component disables controls while loading, replaces stale data before a new request, and presents controlled loading, error, empty, metadata, card, and pagination states.

Implementation details remain governed by the approved design and plan.
