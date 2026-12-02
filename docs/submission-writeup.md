# Submission Write-up

> Maximum length: 1.5 pages. Replace pending markers only with observed evidence.

## Endpoint Discovery

TMview loads results through JSON, not the page HTML. DevTools/HAR showed `POST https://www.tmdn.org/tmview/api/search/results?translate=true` with `Accept: application/json`, JSON content type, TMview `Origin`/`Referer`, and an ordinary user agent. The body is `{"page":"1","pageSize":"30","criteria":"C","basicSearch":"nike","fields":["ST13","tmName","tmOffice","applicationNumber","applicationDate","tradeMarkStatus","niceClass","applicantName"]}`. It requires no cookie, login, or authorization token; separate facet/detail calls are unnecessary.

## What Broke First and the Fix

The first full lint run failed because TypeScript 7 was newer than the TypeScript ESLint API supported by the selected Next.js toolchain. I pinned the latest compatible TypeScript 6 and ESLint 9 releases instead of suppressing the check. The production build then exposed Next.js 16's reserved `proxy.ts` filename; renaming the outbound module to `proxy-client.ts` fixed the convention collision. The final local gate passes 72 tests, lint, typecheck, and production build.

## Proxy and Rotation

The application prefers ScraperAPI's verified HTTPS residential endpoint and retains request-scoped Undici `ProxyAgent` dispatchers as a legacy fallback. Every provider request sets `premium=true`, `max_cost=10`, and `keep_headers=true`. A bounded viability request returned 15,989 live TMview results; automated tests use mocks and spend no credits. A shared gate accepts 10 live calls per minute and one in-flight call; a 100-call fake-backed burst admitted one and returned `429` for 99 without external traffic. Missing, malformed, unavailable, or timed-out proxy configuration fails closed; there is no direct fallback or application-level retry loop.

## Deployment and Secrets

The committed Blueprint deployed one Render Free Node service (`srv-dc7v8015efls739rlvo0`) at `https://tmview-live-data-bridge.onrender.com` with no database or paid add-on. The merged dashboard (`d8f1b96`, UI commit `fcb665d`) provides explicit-submit live search, readable cards, and pagination without calls on load or input; a root-only check confirmed the live search form. `SCRAPER_API_KEY` is a dashboard secret and `.env*`, the supplied PDFs, HAR, and local evidence are excluded from Git. The no-card provider trial advertises 5,000 credits for seven days, which covers the required five-day availability window. The deployed `/health` returned residential egress evidence, and `/search?q=nike&page=1` returned 15,989 total results, 30 rows, residential egress evidence, and a live timestamp.

## Limitations

- Render Free cold starts after inactivity.
- The ScraperAPI trial is credit-limited and expires after seven days; `/health` costs up to 10 credits and `/search` up to 20.
- No application-level retry or cache by design; ScraperAPI may retry internally within the bounded provider request.
