# TMview Live Data Bridge

A zero-cost, proxy-routed API bridge for live public trademark results from TMview.

## Status

The application, tests, CI gate, and zero-cost Render Blueprint are merged on `main`. Local Webshare verification confirmed rotation through two distinct free proxy exits, but TMview rejected the shared exits with its access-control page. A disposable Cloudflare Worker viability test reached TMview from a separate zero-cost network and received the same rejection. Public deployment is paused rather than publishing a knowingly non-functional search endpoint.

## Endpoints

- `GET /search?q=<term>&page=<n>` — validates `q` (1–200 characters) and optional `page` (1–10,000), then returns live TMview results, proxy egress evidence, and a UTC fetch timestamp.
- `GET /health` — confirms the configured proxy path and returns its observed public IP.

Both routes send `Cache-Control: no-store`. A process-wide gate accepts at most 10 combined live calls per minute and one in-flight call; excess traffic receives `429` with `Retry-After`. Missing or invalid proxy configuration fails closed, and the service never falls back to direct egress.

## Local setup

Requirements: Node.js 26.13.1 and npm.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Set `PROXY_URLS` in `.env.local` to one or more comma-separated authenticated HTTP(S) proxy URLs. Never commit that file.

```bash
curl "http://localhost:3000/health"
curl "http://localhost:3000/search?q=nike&page=1"
```

Without `PROXY_URLS`, `/health` returns `503` and `/search` returns `502` without making a direct outbound request.

## Verification

```bash
npm run verify
```

The gate runs ESLint, TypeScript, 55 isolated tests, and the production build. Automated tests use injected fakes and never contact TMview, Webshare, or the IP-echo service. The bounded load test sends 100 simultaneous fake-backed `/search` calls and verifies exactly one is admitted.

## Zero-cost deployment

`render.yaml` defines one Render Free Node service. Create it as a Blueprint, keep the workspace without a payment method, and enter `PROXY_URLS` as a secret when prompted. Render suspends a no-payment-method workspace at exhausted free limits instead of billing it; free services sleep after 15 minutes idle and can take about one minute to wake.

Use only a no-card proxy allocation that cannot create overage charges and has passed one bounded local TMview search. The tested Webshare free shared exits are rejected by TMview and must not be deployed. See [the runbook](docs/runbook.md) for exact deployment, smoke-test, rollback, and removal steps.

## Architecture

- Next.js App Router with TypeScript
- One stateless Node.js web service
- Render Free without a payment method for hard-zero hosting cost
- Free Webshare HTTP proxies for outbound rotation
- GitHub Actions on a public repository for zero-cost CI

See [the design](docs/superpowers/specs/2026-12-02-tmview-live-data-bridge-design.md), [implementation plan](docs/superpowers/plans/2026-12-02-tmview-live-data-bridge.md), [architecture](docs/architecture.md), and [decisions](docs/decisions.md).

## Repository Workflow

Every implementation change starts from updated `main` on a feature branch, is verified, submitted as a pull request, reviewed with `.codex/skills/pr-review/SKILL.md`, and merged only after approval.

Private assignment PDFs, the email export, raw HAR, proxy credentials, and local previews are intentionally excluded from Git.
