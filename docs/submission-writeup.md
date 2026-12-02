# Submission Write-up

> Maximum length: 1.5 pages. Replace pending markers only with observed evidence.

## Endpoint Discovery

TMview loads results through a JSON POST request rather than the page HTML. The exact sanitized request and discovery method are documented in `docs/assignment-analysis.md`.

## What Broke First and the Fix

The first full lint run failed because TypeScript 7 was newer than the TypeScript ESLint API supported by the selected Next.js toolchain. I pinned the latest compatible TypeScript 6 and ESLint 9 releases instead of suppressing the check. The production build then exposed Next.js 16's reserved `proxy.ts` filename; renaming the outbound module to `proxy-client.ts` fixed the convention collision. The final local gate passes 47 tests, lint, typecheck, and production build.

## Proxy and Rotation

The application uses request-scoped Undici `ProxyAgent` dispatchers and a process-local round-robin pool. Missing, malformed, unavailable, or timed-out proxy configuration fails closed; there is no direct fallback and no retry loop. `/health` and `/search` obtain public egress evidence through the same pool. Credentialed IP and rotation evidence is pending and will not be invented from the HAR.

## Deployment and Secrets

The committed Blueprint defines one Render Free Node service with no database or paid add-on. The deployment workspace must have no payment method so exhausted free limits suspend service/builds instead of billing. `PROXY_URLS` is a dashboard secret and `.env*`, PDFs, HAR, and local evidence are excluded from Git. Live URL pending.

## Limitations

- Render Free cold starts after inactivity.
- Free shared proxy availability and TMview acceptance require live verification.
- No automatic retry or cache by design, to remain gentle and return genuinely live data.
