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
- Live `/search`, proxy-evidence `/health`, and static `/` page implemented.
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

## Current

- ScraperAPI integration and the local live search are verified. Render deployment is next after the reviewed branch reaches `main`.

## Next

- Open, review, and merge the ScraperAPI pull request.
- Deploy one Render Free revision, then run exactly one deployed `/health` and `/search` sequence and record sanitized evidence.

## Blockers

- Deployment needs a Render account with no payment method attached.

## Known Limitations

- Render Free cold starts may take about one minute after 15 minutes idle.
- The tested free shared datacenter exits are blocked by TMview despite successful IP-echo traffic.
- `/search` performs one TMview request plus one proxy IP-echo request so the response can include observed egress evidence.
- ScraperAPI's trial is limited to seven days and 5,000 credits. The dashboard showed 20 credits before final verification; two bounded health diagnostics and one successful search used at most 40 more credits.
