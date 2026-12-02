# Runbook

## Cost Guardrail

Use Render Free with no payment method attached. Do not upgrade the service, add paid resources, or configure artificial keep-alive traffic. Recheck [Render Free limits](https://render.com/docs/free) immediately before deployment.

Use only a proxy allocation that requires no payment method and cannot create overage charges. The tested Webshare free shared exits are not deployable because TMview rejects them. Recheck the selected provider's current terms and five-day allowance immediately before creating credentials.

GitHub Actions is zero cost on standard hosted runners while this repository is public. Recheck [GitHub Actions billing](https://docs.github.com/en/actions/concepts/billing-and-usage) before enabling CI.

## Required Runtime Configuration

- `PROXY_URLS`: secret comma-separated HTTP proxy endpoints.
- `OUTBOUND_TIMEOUT_MS`: optional; planned default `12000`.
- `POLITE_DELAY_MS`: optional; default `250`.
- `IP_ECHO_URL`: optional; default `https://api.ipify.org?format=json`.

## Deployment

1. Keep the Render workspace without a payment method.
2. In Render, choose **New → Blueprint** and connect this public GitHub repository.
3. Confirm the Blueprint selects `plan: free`, one service, branch `main`, build `npm ci && npm run build`, and start `npm start`. Do not configure `/health` as Render's periodic HTTP probe: the assignment endpoint intentionally calls an external proxy and would consume free bandwidth every few seconds. The Blueprint relies on Render's default TCP probe.
4. When prompted for `PROXY_URLS`, paste only proxy URLs that have already passed one bounded local TMview search. Do not paste them into Git, a PR, logs, screenshots, or documentation.
5. Confirm `NODE_VERSION=26.13.1`; leave the non-secret timeout, delay, and IP-echo defaults from `render.yaml`.
6. Deploy and record the Render revision and public `.onrender.com` URL in the submission evidence.

Do not add a database, persistent disk, paid plan, custom monitor, preview service, or keep-alive request. Check **Billing → Monthly Included Usage** before and after deployment. Without a payment method, exhausted bandwidth suspends free services and exhausted pipeline minutes disable new builds rather than billing; the current deployed artifact remains available unless the service itself is suspended.

## Smoke Test

After automated verification passes, the allowed final smoke sequence is:

1. Locally call `/health` twice to exercise two proxy selections; record only whether the observed IPs differ.
2. Locally call `/search?q=nike&page=1` once; verify `count <= 30`, all nine result fields, the live timestamp, and egress IP.
3. After deployment, call `/health` once and `/search?q=nike&page=1` once.
4. Sanitize saved examples: keep no credential, proxy endpoint, raw upstream body, or incidental personal data beyond the required public trademark fields.

### 2026-12-02 local evidence

- Two `/health` calls succeeded and returned distinct egress IPs.
- One `/search?q=nike&page=1` call returned the controlled `502` upstream error.
- Five bounded diagnostic TMview attempts followed: working free shared exits received TMview's HTML `Request Rejected` response even with the captured request shape, and one exit timed out.
- One disposable Cloudflare Worker viability request reached TMview from a separate zero-cost network and received the same rejection. The Worker was not adopted because it neither solved access nor satisfied the configured-proxy design.
- The automated bounded-load check issued 100 simultaneous `/search` calls against a delayed fake upstream: one was admitted and 99 received `429`; no external request was made.
- Deployment remains stopped under the rule below; no direct fallback, browser automation, paid resource, or access-control workaround was used.

## Traffic Guardrail

The single-instance service accepts at most 10 combined live-route calls in a fixed 60-second window and one in-flight live call. Excess calls return `429` with `Retry-After`; invalid `/search` input is rejected before consuming capacity. This gate protects TMview and the free proxy allowance, but it is process-local. Do not scale beyond one instance without replacing it with a shared limiter.

Expected cold-start behavior: after 15 minutes without inbound traffic, the first request can take about one minute while Render wakes the free service. Do not work around this with artificial traffic.

## Rollback and Removal

- Render Free permits rollback to the two most recent previous deploys. Select the last known-good revision in the dashboard, then repeat exactly one `/health` and one `/search` smoke request.
- If proxy credentials are exposed, rotate them in Webshare first, replace the Render secret, redeploy, and inspect Git history before declaring containment.
- Record submission time and the required removal time five days later. At removal, delete the Render service and revoke or rotate the assignment proxy credentials.
- If live verification shows TMview blocks every free shared IP, stop and document the limitation; do not bypass access controls or silently use direct Render egress.
