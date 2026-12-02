# ScraperAPI Residential Egress Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Route TMview and IP-echo requests through ScraperAPI's verified HTTPS residential path while retaining the existing HTTP-proxy fallback.

**Architecture:** Extend the existing proxy selection with a discriminated ScraperAPI kind. Configuration chooses ScraperAPI when its key is present; `proxiedJson` rewrites only that selection to the provider's HTTPS API endpoint and otherwise preserves the current Undici `ProxyAgent` path.

**Tech Stack:** Next.js 16, TypeScript, Undici, Vitest, Render Free, ScraperAPI.

**Spec:** `docs/superpowers/specs/2026-12-02-scraperapi-residential-design.md`

## Global Constraints

- Never disable TLS verification or expose `SCRAPER_API_KEY`.
- Send `premium=true`, `max_cost=10`, and `keep_headers=true` on every ScraperAPI call.
- Preserve legacy `PROXY_URLS`, public API shapes, no-store behavior, the live-call gate, and one TMview call per search.
- No dependency additions, caching, application-level retries, browser automation, or direct fallback.

## Review Focus

- Missing both credential modes fails closed before network access.
- A ScraperAPI key present beside legacy proxies takes precedence without leaking either secret.
- POST method, body, and TMview headers survive the HTTPS provider hop.
- Non-success, invalid JSON, and timeout errors stay generic and redact the API key.
- IP echo and TMview both use ScraperAPI when selected; legacy proxy behavior remains green.

---

### Task 1: Configuration and ScraperAPI outbound selection

**Files:**
- Modify: `src/config.ts`
- Modify: `src/proxy-client.ts`
- Modify: `src/runtime.ts`
- Modify: `tests/config.test.ts`
- Modify: `tests/proxy.test.ts`

**Interfaces:**
- Produces: `AppConfig.scraperApiKey?: string`, discriminated `ProxySelection`, and `createScraperApiPool(apiKey): ProxyPool`.
- Preserves: `proxiedJson<T>(input, init, proxy, timeoutMs, request?)`.

- [x] **Step 1: Add failing configuration tests** for key-only configuration, ScraperAPI precedence, and missing-both fail-closed behavior.
- [x] **Step 2: Run `npm test -- tests/config.test.ts`** and observe the expected failures.
- [x] **Step 3: Implement minimal configuration selection** without including credential values in errors.
- [x] **Step 4: Run the configuration tests** and confirm they pass.
- [x] **Step 5: Add failing outbound tests** asserting the exact ScraperAPI HTTPS URL parameters, forwarded POST method/body/headers, no dispatcher, and generic secret-redacting errors.
- [x] **Step 6: Run `npm test -- tests/proxy.test.ts`** and observe the expected failures.
- [x] **Step 7: Implement the discriminated selection and HTTPS request rewrite** with no changes to the legacy HTTP-proxy branch.
- [x] **Step 8: Run `npm test -- tests/config.test.ts tests/proxy.test.ts tests/search-route.test.ts tests/health-route.test.ts`** and confirm they pass.

### Task 2: Deployment, evidence, and documentation

**Files:**
- Modify: `.env.example`
- Modify: `render.yaml`
- Modify: `README.md`
- Modify: `docs/architecture.md`
- Modify: `docs/decisions.md`
- Modify: `docs/progress.md`
- Modify: `docs/runbook.md`
- Modify: `docs/submission-writeup.md`
- Modify: `docs/final-submission-checklist.md`

**Interfaces:**
- Consumes: `SCRAPER_API_KEY` and the unchanged public route contracts.
- Produces: a Render secret declaration, 70-second timeout, bounded live evidence, and synchronized submission instructions.

- [x] **Step 1: Update deployment configuration and examples** so `SCRAPER_API_KEY` is secret, `PROXY_URLS` is optional legacy configuration, and timeout is `70000`.
- [x] **Step 2: Synchronize architecture, decisions, progress, runbook, checklist, and write-up** with the verified ScraperAPI result and remaining Render evidence.
- [x] **Step 3: Run `npm run verify` and `git diff --check`**; require lint, typecheck, all tests, and production build to pass.
- [x] **Step 4: Run one bounded local live sequence** through the ignored key, recording only sanitized totals, counts, egress evidence, and timestamp.
- [x] **Step 5: Commit with verified SSH signing**, push the branch, open a PR, persist the `.codex` review, and request owner merge.
