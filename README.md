# TMview Live Data Bridge

A zero-cost, proxy-routed API bridge for live public trademark results from TMview.

## Status

The application is live on Render Free and verified through ScraperAPI's residential HTTPS path. On 2 December 2026, the deployed `/search?q=nike&page=1` returned 15,989 total results, 30 normalized rows, residential egress evidence, and a fresh UTC timestamp.

- Dashboard: `https://tmview-live-data-bridge.onrender.com`
- Search: `https://tmview-live-data-bridge.onrender.com/search?q=nike&page=1`
- Health: `https://tmview-live-data-bridge.onrender.com/health`

The deployed dashboard (`d8f1b96`, UI commit `fcb665d`) provides an explicit-submit search form, readable result cards, and previous/next page controls. It never searches on page load or while typing. A root-only check on the live service confirmed the search form is published without calling live API routes.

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

Set `SCRAPER_API_KEY` in `.env.local`. The legacy `PROXY_URLS` setting remains available only when the key is absent. Never commit `.env.local`.

```bash
curl "http://localhost:3000/health"
curl "http://localhost:3000/search?q=nike&page=1"
```

Without either credential mode, `/health` returns `503` and `/search` returns `502` without making a direct outbound request.

## Verification

```bash
npm run verify
```

The gate runs ESLint, TypeScript, 72 isolated tests, and the production build. Automated tests use injected fakes and never contact TMview, ScraperAPI, Webshare, or the IP-echo service. The bounded load test sends 100 simultaneous fake-backed `/search` calls and verifies exactly one is admitted.

## Zero-cost deployment

`render.yaml` defines one Render Free Node service. Create it as a Blueprint, keep the workspace without a payment method, and enter `SCRAPER_API_KEY` as a secret when prompted. Render suspends a no-payment-method workspace at exhausted free limits instead of billing it; free services sleep after 15 minutes idle and can take about one minute to wake.

ScraperAPI's no-card trial advertises 5,000 credits for seven days. Every provider request is capped with `max_cost=10`; `/health` uses one provider request and `/search` uses two. The application adds no retries, although ScraperAPI may retry internally within the 70-second timeout. See [the runbook](docs/runbook.md) for the exact credit budget, deployment, smoke test, rollback, and removal steps.

## Architecture

- Next.js App Router with TypeScript
- One stateless Node.js web service
- Render Free without a payment method for hard-zero hosting cost
- ScraperAPI trial HTTPS endpoint for residential rotation, with legacy HTTP-proxy fallback
- GitHub Actions on a public repository for zero-cost CI

See [the design](docs/superpowers/specs/2026-12-02-tmview-live-data-bridge-design.md), [implementation plan](docs/superpowers/plans/2026-12-02-tmview-live-data-bridge.md), [architecture](docs/architecture.md), and [decisions](docs/decisions.md).

## Repository Workflow

Every implementation change starts from updated `main` on a feature branch, is verified, submitted as a pull request, reviewed with `.codex/skills/pr-review/SKILL.md`, and merged only after approval.

Private assignment PDFs, the email export, raw HAR, proxy credentials, and local previews are intentionally excluded from Git.
