# Runbook

## Cost Guardrail

Use Render Free with no payment method attached. Do not upgrade the service, add paid resources, or configure artificial keep-alive traffic. Recheck [Render Free limits](https://render.com/docs/free) immediately before deployment.

Use Webshare's free allocation only. Recheck [Webshare pricing](https://www.webshare.io/pricing) immediately before creating credentials.

GitHub Actions is zero cost on standard hosted runners while this repository is public. Recheck [GitHub Actions billing](https://docs.github.com/en/actions/concepts/billing-and-usage) before enabling CI.

## Required Runtime Configuration

- `PROXY_URLS`: secret comma-separated HTTP proxy endpoints.
- `OUTBOUND_TIMEOUT_MS`: optional; planned default `12000`.
- `POLITE_DELAY_MS`: optional; planned default `250`.
- `IP_ECHO_URL`: optional verified HTTPS JSON endpoint.

## Deployment

Pending implementation. The final procedure will connect the GitHub repository to one Render Free web service, use `npm ci && npm run build`, start with `npm start`, and enter `PROXY_URLS` as a secret environment value in the dashboard.

## Smoke Test

Pending implementation and credentials. The allowed final smoke sequence is:

1. One `/health` request.
2. One `/search?q=nike&page=1` request.
3. Validate exact JSON, live timestamp, and proxy exit evidence.

## Rollback and Removal

Pending first deployment. Retain at least two known-good Render deploys, record the submitted revision, and remove the service after the required five-day availability window.
