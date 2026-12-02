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

## Current

- Proxy rotation is verified. Live TMview search and deployment are blocked by TMview rejecting both tested zero-cost datacenter paths.

## Next

- Provide a no-card residential proxy trial that remains free for the required five-day availability window. Account creation may require owner-controlled SMS verification.
- Repeat one local search only after the proxy path changes.
- Deploy one Render Free revision only after local `/search` succeeds, then record sanitized evidence and complete the live URL documentation.

## Blockers

- TMview returns an HTML access-control rejection through the working Webshare free shared exits and a disposable Cloudflare Worker; direct fallback and browser automation are intentionally forbidden.
- Deployment needs a Render account with no payment method attached.

## Known Limitations

- Render Free cold starts may take about one minute after 15 minutes idle.
- The tested free shared datacenter exits are blocked by TMview despite successful IP-echo traffic.
- `/search` performs one TMview request plus one proxy IP-echo request so the response can include observed egress evidence.
