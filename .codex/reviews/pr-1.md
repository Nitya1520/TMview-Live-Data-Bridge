# PR #1 Review — TMview Live Data Bridge

## Metadata

- PR: `#1 feat: implement live TMview data bridge`
- Base: `main` at `e8f81a19e409dfd7f0575c990ff8d81d7c2e8ec4`
- Initial head: `fb60b7f66d7b0233d171f37f1c6aeae2a13278a7`
- Re-reviewed fix head: `19da95f05bf88264d4a74a09566b37a1d4916e2c`
- Branch: `feat/live-tmview-api`
- Review date: 2026-12-02

## Verification Evidence

- `npm run verify` at the fix head: PASS.
  - ESLint: PASS.
  - TypeScript: PASS.
  - Vitest: 5 files, 49 tests PASS.
  - Next.js production build: PASS; `/`, `/health`, and `/search` present.
- `git diff --check`: PASS.
- `render.yaml` parse and cost guard: PASS; one `free` service and no periodic HTTP health check.
- GitHub check `verify` on the initial head: PASS. A new check is required after the fix push.
- Live calls made during automated review: `0`.

## Initial Findings

### Critical

1. **TMview and egress evidence used different proxy selections** — `app/search/route.ts`, `src/proxy-client.ts`, `src/runtime.ts`
   - Impact: with two proxies, TMview repeatedly used slot 0 while the response reported slot 1, so rotation and evidence were false.
   - Fix: select once per `/search` call and reuse the same `ProxySelection` for both TMview and IP echo.
   - Status: **Resolved** in `19da95f`; regression coverage proves successive searches use slots 0 then 1 for both operations.

### Important

1. **Render periodically called the external-proxy `/health` route** — `render.yaml`
   - Impact: probes every few seconds could consume the free proxy allowance and fail Render's five-second health deadline while the app allows 12 seconds.
   - Fix: remove `healthCheckPath` and use Render's default TCP probe.
   - Status: **Resolved** in `19da95f`.

2. **IP echo accepted arbitrary non-empty strings** — `src/runtime.ts`, `app/health/route.ts`
   - Impact: the API could claim `not-an-ip` as verified proxy evidence.
   - Fix: trim and validate with Node `net.isIP`; return a controlled failure for invalid data.
   - Status: **Resolved** in `19da95f` with route regression coverage.

3. **Submission write-up omitted the exact discovered request** — `docs/submission-writeup.md`
   - Impact: a graded discovery requirement was only referenced indirectly.
   - Fix: include method, URL, relevant headers, exact reduced JSON body, and absence of cookie/authentication.
   - Status: **Resolved** in `19da95f`.

4. **Live proxy, TMview, deployment, and five-day evidence are absent** — README and submission documents
   - Impact: fake-based tests cannot prove Webshare acceptance, observed rotation, public reachability, or the required availability window.
   - Fix: run the plan's minimal credentialed smoke sequence, deploy the Free service, and record sanitized observed evidence.
   - Status: **Open — blocked on owner-supplied Webshare and Render access.**

### Minor

1. **Progress document contained obsolete pre-PR steps** — `docs/progress.md`
   - Status: **Resolved** with this report.

## Requirements Checklist

- Exact API shape and nine trademark fields: PASS structurally.
- Query/page validation and pagination payload: PASS.
- One TMview request per search; no retries: PASS.
- Proxy-only fail-closed behavior: PASS.
- Round-robin rotation with matching egress evidence: PASS after fix.
- Valid IP evidence: PASS after fix.
- Credential and upstream-body redaction: PASS for reviewed public paths.
- No live-response caching: PASS.
- Bounded timeouts: PASS.
- Hard-zero deployment configuration: PASS statically; account state pending.
- CI, tests, and production build: PASS locally; updated remote check pending.
- Documentation synchronization: PASS except live evidence placeholders.
- Public deployment and five-day availability: BLOCKED.

## Verdict

**BLOCK**

No Critical or Important code finding remains at `19da95f`. Merge remains blocked until the updated branch passes GitHub CI and the required credentialed proxy/TMview smoke evidence plus public Render deployment are recorded. The PR must not claim live success before those observations exist.
