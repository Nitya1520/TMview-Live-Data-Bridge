# Runbook

## Cost Guardrail

Use Render Free with no payment method attached. Do not upgrade the service, add paid resources, or configure artificial keep-alive traffic. Recheck [Render Free limits](https://render.com/docs/free) immediately before deployment.

Use the no-card ScraperAPI trial only. It advertises 5,000 credits for seven days, covering the required five-day window when activation is timed with submission. Do not add a payment method or convert the account to a paid plan.

GitHub Actions is zero cost on standard hosted runners while this repository is public. Recheck [GitHub Actions billing](https://docs.github.com/en/actions/concepts/billing-and-usage) before enabling CI.

## Required Runtime Configuration

- `SCRAPER_API_KEY`: preferred secret trial credential.
- `PROXY_URLS`: optional legacy comma-separated HTTP proxy endpoints, used only when no ScraperAPI key exists.
- `OUTBOUND_TIMEOUT_MS`: optional; deployment default `70000` because provider requests can take up to 60 seconds.
- `POLITE_DELAY_MS`: optional; default `250`.
- `IP_ECHO_URL`: optional; default `https://httpbin.org/ip`.

## Deployment

1. Keep the Render workspace without a payment method.
2. In Render, choose **New → Blueprint** and connect this public GitHub repository.
3. Confirm the Blueprint selects `plan: free`, one service, branch `main`, build `npm ci && npm run build`, and start `npm start`. Do not configure `/health` as Render's periodic HTTP probe: the assignment endpoint intentionally calls an external proxy and would consume free bandwidth every few seconds. The Blueprint relies on Render's default TCP probe.
4. When prompted for `SCRAPER_API_KEY`, paste the trial key. Do not paste it into Git, a PR, logs, screenshots, or documentation.
5. Confirm `NODE_VERSION=26.13.1`; leave the non-secret timeout, delay, and IP-echo defaults from `render.yaml`.
6. Deploy and record the Render revision and public `.onrender.com` URL in the submission evidence.

Do not add a database, persistent disk, paid plan, custom monitor, preview service, or keep-alive request. Check **Billing → Monthly Included Usage** before and after deployment. Without a payment method, exhausted bandwidth suspends free services and exhausted pipeline minutes disable new builds rather than billing; the current deployed artifact remains available unless the service itself is suspended.

## Smoke Test

After automated verification passes, the allowed final smoke sequence is:

1. Locally call `/health` once; record only that a valid observed IP was returned (up to 10 credits).
2. Locally call `/search?q=nike&page=1` once; verify `count <= 30`, all nine result fields, the live timestamp, and egress IP (up to 20 credits).
3. After deployment, call `/health` once and `/search?q=nike&page=1` once.
4. Sanitize saved examples: keep no credential, proxy endpoint, raw upstream body, or incidental personal data beyond the required public trademark fields.

### 2026-12-02 local evidence

- Two `/health` calls succeeded and returned distinct egress IPs.
- One `/search?q=nike&page=1` call returned the controlled `502` upstream error.
- Five bounded diagnostic TMview attempts followed: working free shared exits received TMview's HTML `Request Rejected` response even with the captured request shape, and one exit timed out.
- One disposable Cloudflare Worker viability request reached TMview from a separate zero-cost network and received the same rejection. The Worker was not adopted because it neither solved access nor satisfied the configured-proxy design.
- The automated bounded-load check issued 100 simultaneous `/search` calls against a delayed fake upstream: one was admitted and 99 received `429`; no external request was made.
- One bounded ScraperAPI HTTPS viability request returned live TMview JSON with 15,989 total results and 30 rows. The dashboard showed 20 credits consumed by viability checks.
- The first IP-evidence check exposed an incompatible ipify response. One HTTPBin diagnostic isolated the standard `origin` shape; both failed safely with `503` and no credential leakage.
- After the parser fix, one local `/search?q=nike&page=1` returned HTTP `200`, 15,989 total results, 30 rows, egress `181.176.231.192`, and timestamp `2026-12-02T10:12:53.687Z`.
- The Render service (`srv-dc7v8015efls739rlvo0`) deployed merged commit `6b396d38df13c0b1b268dbf6a556c7dbbea41eaf` on the `free` plan at `https://tmview-live-data-bridge.onrender.com`, and subsequently auto-deployed PR #5 (`d8f1b96`, UI commit `fcb665d`).
- The single deployed `/health` returned HTTP `200` with egress `165.16.47.7`.
- The single deployed `/search?q=nike&page=1` returned HTTP `200`, 15,989 total results, 30 rows, egress `183.89.245.152`, and timestamp `2026-12-02T10:37:10.615Z`.
- A root-only check on `https://tmview-live-data-bridge.onrender.com` after PR #5 deployed confirmed the search form is present without calling either live API route.
- No provider calls are made by automated tests. Do not repeat the completed local or deployed smoke sequences.

## Dashboard Verification

Loading `/` must not call `/search` or `/health`. Verify the form, labels, responsive cards, and public URLs through automated tests and a local static request only. A user-triggered submit or pagination click is a live search and costs up to 20 credits, so do not use it for visual regression checks.

PR #5 merged (`d8f1b96`, UI commit `fcb665d`) and Render auto-deployed; a root-only check confirmed the search form is present without submitting the form or calling either live API route.

## Traffic Guardrail

The single-instance service accepts at most 10 combined live-route calls in a fixed 60-second window and one in-flight live call. Excess calls return `429` with `Retry-After`; invalid `/search` input is rejected before consuming capacity. This gate protects TMview and the free proxy allowance, but it is process-local. Do not scale beyond one instance without replacing it with a shared limiter.

Expected cold-start behavior: after 15 minutes without inbound traffic, the first request can take about one minute while Render wakes the free service. Do not work around this with artificial traffic.

## Rollback and Removal

- Render Free permits rollback to the two most recent previous deploys. Select the last known-good revision in the dashboard, then repeat exactly one `/health` and one `/search` smoke request.
- If the ScraperAPI key is exposed, revoke it with the provider, replace the Render secret, redeploy, and inspect Git history before declaring containment.
- Record submission time and the required removal time five days later. At removal, delete the Render service and revoke or rotate the assignment proxy credentials.
- If live verification shows TMview blocks every free shared IP, stop and document the limitation; do not bypass access controls or silently use direct Render egress.
