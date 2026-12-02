# Architecture

## System

```text
Reviewer
   |
   v
Render Free HTTPS service
   +-- GET /              static usage information
   +-- GET /health        proxy -> IP echo
   `-- GET /search        validate -> delay -> proxy -> TMview -> normalize
```

The application is one stateless Next.js service. It has no database, queue, cache, background job, or persistent filesystem dependency.

## Trust Boundaries

- Query parameters are untrusted and validated before outbound work.
- Environment configuration is untrusted and must fail closed when proxy settings are absent or malformed.
- TMview and IP-echo responses are untrusted and validated before returning public JSON.
- Proxy credentials are secrets and must never enter Git, logs, errors, or responses.

## Runtime Boundaries

- `app/search/route.ts`: HTTP input/output only.
- `app/health/route.ts`: proxy readiness evidence only.
- `src/config.ts`: environment validation.
- `src/proxy-client.ts`: round-robin selection and proxied JSON requests. The name avoids Next.js 16's reserved `proxy.ts` convention.
- `src/runtime.ts`: one lazy process-local configuration and proxy pool shared by both live routes.
- `src/tmview.ts`: TMview request and result normalization.
- `src/http.ts`: stable public errors and response headers.

## Failure Behavior

- Missing or unavailable proxy: fail; never send directly.
- Invalid client input: `400` with stable error JSON.
- Invalid upstream response: controlled `502`.
- Upstream timeout: controlled `504`.
- IP-echo failure: `/health` returns `503`.
- Live routes use `Cache-Control: no-store`.

## Request Flow

`/search` validates query parameters before loading runtime configuration. A successful request selects one proxy, waits the configured polite delay, sends one reduced TMview POST through that dispatcher, validates and normalizes the response, then obtains egress evidence through the same dispatcher. The pool advances once per search so the reported IP belongs to the proxy that carried the TMview call. No response is cached or persisted.

`/health` makes only the proxied IP-echo request and rejects values that are not valid IPv4 or IPv6 addresses. Both routes use the same process-local round-robin pool; a one-entry pool supports a provider-managed rotating gateway.

The static `/` page contains usage instructions and makes no automatic API calls.

Implementation details remain governed by the approved design and plan.
