# Submission Write-up

> Maximum length: 1.5 pages. Replace pending markers only with observed evidence.

## Endpoint Discovery

TMview loads results through JSON, not the page HTML. DevTools/HAR showed `POST https://www.tmdn.org/tmview/api/search/results?translate=true` with `Accept: application/json`, JSON content type, TMview `Origin`/`Referer`, and an ordinary user agent. The body is `{"page":"1","pageSize":"30","criteria":"C","basicSearch":"nike","fields":["ST13","tmName","tmOffice","applicationNumber","applicationDate","tradeMarkStatus","niceClass","applicantName"]}`. It requires no cookie, login, or authorization token; separate facet/detail calls are unnecessary.

## What Broke First and the Fix

The first full lint run failed because TypeScript 7 was newer than the TypeScript ESLint API supported by the selected Next.js toolchain. I pinned the latest compatible TypeScript 6 and ESLint 9 releases instead of suppressing the check. The production build then exposed Next.js 16's reserved `proxy.ts` filename; renaming the outbound module to `proxy-client.ts` fixed the convention collision. The final local gate passes 55 tests, lint, typecheck, and production build.

## Proxy and Rotation

The application uses request-scoped Undici `ProxyAgent` dispatchers and a process-local round-robin pool. A shared gate accepts 10 live calls per minute and one in-flight call; a 100-call fake-backed burst admitted one and returned `429` for 99 without external traffic. Missing, malformed, unavailable, or timed-out proxy configuration fails closed; there is no direct fallback or retry loop. Two credentialed `/health` calls succeeded through distinct Webshare exits, proving local rotation without recording credentials or endpoints.

## Deployment and Secrets

The committed Blueprint defines one Render Free Node service with no database or paid add-on. The deployment workspace must have no payment method so exhausted free limits suspend service/builds instead of billing. `PROXY_URLS` is a dashboard secret and `.env*`, the supplied PDFs, HAR, and local evidence are excluded from Git. Deployment is paused: TMview returned its HTML `Request Rejected` page through working free shared exits, an exact replay of the captured request, and one disposable Cloudflare Worker request. Publishing a service whose required search route is known to fail would misrepresent completion.

## Limitations

- Render Free cold starts after inactivity.
- The tested free Webshare and Cloudflare datacenter exits are rejected by TMview; a no-card residential proxy allocation lasting at least five days is still required.
- No automatic retry or cache by design, to remain gentle and return genuinely live data.
