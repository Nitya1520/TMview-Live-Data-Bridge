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
- Query, mapping, proxy, error, and route contracts covered by 49 tests.
- GitHub Actions verification and Render Free Blueprint added.
- Local `npm run verify` passes, including the production build.
- PR #1 opened; initial independent review completed against `fb60b7f`.
- Review fixes pin TMview and IP evidence to the same rotating proxy, validate IP output, and keep Render on its default TCP probe.
- Independent re-review of `19da95f` found no remaining Critical or Important code findings.
- PR #1 merged into `main` as `44cdb8b`.
- A local ignored `.env.local` now contains the 10 no-card Webshare HTTP proxies; credentials remain outside Git.
- Two `/health` calls succeeded through distinct proxy exits, confirming round-robin egress.
- One application search and five bounded diagnostic TMview attempts were made. Working Webshare exits received TMview's HTML `Request Rejected` page even when replaying the captured browser request shape; one free exit timed out.

## Current

- Proxy rotation is verified. Live TMview search and deployment are blocked by TMview rejecting the zero-cost shared proxy path.

## Next

- Choose a compliant proxy path that remains genuinely zero-cost, or explicitly approve a non-zero-cost residential alternative.
- Repeat one local search only after the proxy path changes.
- Deploy one Render Free revision only after local `/search` succeeds, then record sanitized evidence and complete the live URL documentation.

## Blockers

- TMview returns an HTML access-control rejection through the working Webshare free shared exits; direct fallback and browser automation are intentionally forbidden.
- Deployment needs a Render account with no payment method attached.

## Known Limitations

- Render Free cold starts may take about one minute after 15 minutes idle.
- The tested free shared datacenter exits are blocked by TMview despite successful IP-echo traffic.
- `/search` performs one TMview request plus one proxy IP-echo request so the response can include observed egress evidence.
