# ScraperAPI Residential Egress Design

## Intent

Replace the rejected free datacenter path with ScraperAPI's seven-day no-card trial while preserving the existing API contract, secure TLS validation, provider rotation, fail-closed behavior, and hard-zero deployment.

## Constraints

- Use ScraperAPI only through its HTTPS API endpoint; its raw proxy port requires disabling certificate verification and is rejected.
- Set `premium=true`, `max_cost=10`, and `keep_headers=true` for every outbound request so the path uses the residential/mobile pool, caps credit use, and forwards the discovered TMview headers.
- Keep the API key only in `SCRAPER_API_KEY`; never place it in errors, logs, responses, Git, or documentation.
- Prefer `SCRAPER_API_KEY` when both it and legacy `PROXY_URLS` exist. Retain the existing proxy implementation as a tested fallback.
- Both TMview and IP-echo requests must use the selected ScraperAPI path. Provider-managed rotation means separate requests may use different residential exits.
- Do not disable TLS verification, add application-level retries, cache TMview data, or increase the live-call gate. ScraperAPI may retry internally within one bounded provider request.
- Use a 70-second outbound timeout for deployment because ScraperAPI documents requests lasting up to 60 seconds.

## Approaches

### Raw ScraperAPI proxy port - rejected

This requires the smallest configuration change, but the verified Node/Undici spike failed certificate validation and ScraperAPI's examples disable TLS checks. Weakening target TLS is not acceptable.

### ScraperAPI HTTPS endpoint - selected

The verified spike returned live TMview JSON with 15,989 total results and 30 rows. It supports POST bodies and custom headers over normal verified HTTPS. A small outbound selection branch reuses the existing request normalization and error handling.

### New provider-specific service layer - rejected

A separate route/service stack would duplicate mapping, timeouts, errors, and tests. The existing proxy selection abstraction only needs a second discriminated selection kind.

## Behavior

- `loadConfig` accepts a non-empty `SCRAPER_API_KEY` without `PROXY_URLS` and otherwise retains the existing proxy requirement.
- `getRuntime` creates a one-slot provider-managed ScraperAPI selection when the key exists.
- `proxiedJson` sends the original method, body, and headers to ScraperAPI's HTTPS endpoint for that selection; HTTP proxy selections remain unchanged.
- Public responses and route behavior do not change.
- Documentation records the bounded success evidence and keeps deployment evidence pending until Render smoke tests pass.

## Safety and Cost

ScraperAPI advertises 5,000 credits for seven days without a card. Premium requests consume 10 credits each. The existing one-concurrent, ten-per-minute gate and `max_cost=10` prevent bursts and higher-cost modes. No automatic paid continuation is configured.
