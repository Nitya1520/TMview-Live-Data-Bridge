# Progress

## Completed

- Assignment PDFs reviewed.
- TMview result endpoint and response structure identified from the supplied HAR.
- Architecture and implementation plan written.
- Zero-cost options rechecked against official documentation.
- Repository-specific `.codex` rules, commands, and skills created.
- Initial Git and PR workflow defined.
- Foundation pushed to `main` with a GitHub-verified SSH signature.
- Next.js 16 application implemented on `feat/live-tmview-api`.
- Fail-closed proxy pool and proxied JSON client implemented.
- Live `/search`, proxy-evidence `/health`, and interactive `/` dashboard implemented.
- Query, mapping, proxy, error, route, rate, and concurrency contracts covered by 55 tests.
- GitHub Actions verification and Render Free Blueprint added.
- Local `npm run verify` passes, including the production build.
- PR #1 opened; initial independent review completed against `fb60b7f`.
- Review fixes pin TMview and IP evidence to the same rotating proxy, validate IP output, and keep Render on its default TCP probe.
- Independent re-review of `19da95f` found no remaining Critical or Important code findings.
- PR #1 merged into `main` as `44cdb8b`.
- A local ignored `.env.local` now contains the 10 no-card Webshare HTTP proxies; credentials remain outside Git.
- Two `/health` calls succeeded through distinct proxy exits, confirming round-robin egress.
- One application search and five bounded diagnostic TMview attempts were made. Working Webshare exits received TMview's HTML `Request Rejected` page even when replaying the captured browser request shape; one free exit timed out.
- One disposable Cloudflare Worker viability request also reached TMview and received the same HTML `Request Rejected` response. No Worker code, account, or relay was added to the application.
- The source assignment and email PDFs were rechecked against the final deliverables: live URLs plus example JSON, repository link, and a write-up of at most 1.5 pages.
- A submission email template, final checklist, and one-page PDF write-up are prepared without claiming unavailable live evidence.
- A process-wide live-request gate now admits at most 10 combined `/search` and `/health` calls per minute and one in-flight call. A bounded 100-request fake-backed burst admitted one request and returned `429` for the other 99 without external traffic.
- A bounded ScraperAPI HTTPS viability request returned live TMview JSON with 15,989 total results and 30 rows through its residential path.
- ScraperAPI integration now preserves the existing route contracts, verified TLS, fail-closed behavior, and legacy HTTP-proxy fallback. All new tests use mocks and consume no trial credits.
- Local `/search?q=nike&page=1` returned HTTP `200` with 15,989 total results, 30 normalized rows, residential egress `181.176.231.192`, and timestamp `2026-12-02T10:12:53.687Z`.
- The IP-evidence default now uses ScraperAPI's HTTPBin-compatible response and validates either standard `ip` or `origin` JSON without weakening input validation.
- Render CLI 2.40.0 installed and authenticated without browser automation.
- Render Blueprint validated and one `free` Node service deployed from merged `main` commit `6b396d38df13c0b1b268dbf6a556c7dbbea41eaf`.
- Public dashboard returned HTTP `200` at `https://tmview-live-data-bridge.onrender.com`.
- One deployed `/health` returned HTTP `200` with residential egress `165.16.47.7`.
- One deployed `/search?q=nike&page=1` returned HTTP `200`, 15,989 total results, 30 normalized rows, residential egress `183.89.245.152`, and timestamp `2026-12-02T10:37:10.615Z`.
- The dashboard now provides an explicit-submit search form, accessible request states, responsive result cards, and bounded pagination without automatic provider calls.
- The browser boundary is covered for URL encoding, response metadata, API errors, malformed success payloads, network failures, concurrency exclusion, announcements, initial markup, and zero automatic requests; the suite now contains 72 tests.
- PR #5 merged into `main` at `d8f1b96` (UI commit `fcb665d` passed GitHub Actions), Render auto-deployed `srv-dc7v8015efls739rlvo0`, and a root-only check confirmed the live search form at `https://tmview-live-data-bridge.onrender.com` without calling live API routes.
- PR #6 (`docs/final-deployment-evidence`, `73079f1`) merged into `main` at `24e5e72`, synchronizing confirmed UI-deployment wording, `.codex/reviews/pr-5.md`, and the regenerated one-page PDF (`output/pdf/nitya-patel-tmview-writeup.pdf`).
- PR #7 (`docs/pr-6-review-sync`, `c8009cc`) merged into `main` at `08f5e99` with `.codex/reviews/pr-6.md`.
- Owner confirmed `Render → My Workspace → Billing` has no payment method attached (2026-12-02).

## Current

- The public interactive dashboard, required live `/health` and `/search` endpoints, hard-zero billing confirmation, and synchronized submission documentation/PDF are complete.

## Next

- Fill `<College>` in `docs/submission-email.md`, send the submission with `output/pdf/nitya-patel-tmview-writeup.pdf` before the deadline, and remove the Render service five days later.

## Blockers

- None.

## Known Limitations

- Render Free cold starts may take about one minute after 15 minutes idle.
- The tested free shared datacenter exits are blocked by TMview despite successful IP-echo traffic.
- `/search` performs one TMview request plus one proxy IP-echo request so the response can include observed egress evidence.
- ScraperAPI's trial is limited to seven days and 5,000 credits. Starting from the observed 20-credit dashboard reading, two bounded local health diagnostics plus one local search used at most 40 more credits, and the deployed health/search smoke used at most 30 more. The documented upper bound is therefore 90 credits total.
