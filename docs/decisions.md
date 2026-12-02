# Decisions

## ADR-001: Use Render Free as the default deployment

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision:** Deploy one Node.js web service on Render Free with no payment method attached.
- **Reason:** Render supports ordinary authenticated HTTP proxies and, without a payment method, suspends at exhausted free limits instead of billing.
- **Trade-off:** The service sleeps after 15 minutes and may take about one minute to wake.
- **Outcome:** Deployed successfully at `https://tmview-live-data-bridge.onrender.com` on 2026-12-02 using the `free` plan in Singapore.
- **Rejected:** Standard Cloud Run Free Tier because it requires billing and can charge overages. Google Cloud Starter Tier remains an alternative only through its no-billing path.
- **Sources:** [Render Free](https://render.com/docs/free), [Google Cloud free program](https://docs.cloud.google.com/free/docs/free-cloud-features), [Google Cloud Next.js deployment paths](https://cloud.google.com/use-cases/nextjs-app-building-guide).

## ADR-002: Use Next.js with TypeScript

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision:** Use one Next.js App Router application for the API and an interactive landing page that calls the same-origin API only after explicit user action.
- **Reason:** Requested by the project owner and deployable as a normal Node.js service.
- **Trade-off:** More framework/build weight than a bare Node server; the client search adds presentation state but no second service or dependency.

## ADR-003: Fail closed on proxy errors

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision:** TMview and IP-echo requests never fall back to direct hosting-provider egress.
- **Reason:** Proxy use and egress evidence are explicit assignment requirements.
- **Trade-off:** A proxy outage makes the API unavailable, which is more honest than returning non-compliant data.

## ADR-004: Use protected feature-branch delivery

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision:** Establish the repository foundation on initial `main`; every later change starts from updated `main`, uses a feature branch, PR, `.codex` review, verification, and explicit merge approval.
- **Reason:** Keeps `main` releasable and creates an auditable review trail.

## ADR-005: Pin a mutually compatible Node toolchain

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision:** Pin Node 26.13.1, Next.js 16.4.6, TypeScript 6.0.3, ESLint 9.39.5, and Vitest 5.1.2 in the repository and deployment configuration.
- **Reason:** TypeScript 7 is not yet supported by the TypeScript ESLint stack bundled with the selected Next.js release, and Next's lint plugins do not yet support ESLint 10.
- **Trade-off:** TypeScript and ESLint are not on their newest majors; the verified compatible versions are safer than suppressed peer errors.

## ADR-006: Recheck hard-zero services before deployment

- **Status:** Accepted
- **Date checked:** 2026-12-02
- **Decision:** Use one Render Free service in a workspace with no payment method, Webshare's no-card free proxy allocation, and standard GitHub-hosted runners while the repository is public.
- **Reason:** Render documents that a no-payment-method workspace is suspended or has builds disabled when included limits are exhausted instead of being billed. Webshare documents 10 free shared proxies and 1 GB/month without a card. GitHub documents standard hosted Actions as free for public repositories.
- **Limits:** Render provides 750 free instance hours per workspace, sleeps after 15 idle minutes, and can take about one minute to wake. Free Webshare IPs are shared and may be blocked. CI ceases to be guaranteed zero-cost if the repository becomes private.
- **Sources:** [Render Free](https://render.com/docs/free), [Render Blueprint reference](https://render.com/docs/blueprint-spec), [Webshare free plan](https://help.webshare.io/en/articles/8375287-do-you-offer-proxies-for-free), [GitHub Actions billing](https://docs.github.com/en/actions/concepts/billing-and-usage).

## ADR-007: Do not deploy a known-broken proxy path

- **Status:** Superseded by ADR-010 after successful residential verification
- **Date:** 2026-12-02
- **Decision:** Pause deployment until `/search` succeeds through a compliant proxy. Do not use direct egress, browser automation, or an access-control workaround.
- **Evidence:** Two local health calls succeeded through distinct Webshare exits. TMview returned its HTML `Request Rejected` page through working free shared exits, including a replay matching the captured browser request shape; one free exit timed out. Six TMview attempts were made in total: one application smoke test and five bounded diagnostics.
- **Reason:** The assignment requires live proxy-routed data. Deploying a service already known to return `502` would be misleading, while bypassing TMview controls would violate the approved design.
- **Outcome:** The rule prevented deployment of the rejected datacenter path. ADR-010 supplies the accepted zero-cost residential path.

## ADR-008: Reject a Cloudflare Worker relay after a bounded spike

- **Status:** Rejected
- **Date:** 2026-12-02
- **Decision:** Do not add or deploy a Cloudflare Worker relay.
- **Evidence:** One disposable anonymous Worker reached TMview and received HTTP `200` with the same HTML `Request Rejected` access-control page seen through Webshare. The temporary code was not added to this repository.
- **Reason:** The relay did not make live search work and would add a second runtime without satisfying the assignment's configured rotating-proxy requirement.
- **Trade-off:** The remaining hard-zero path requires a residential proxy allocation that lasts at least five days and cannot bill overages.

## ADR-009: Bound live API traffic in process

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision:** Share one fixed-window gate across `/search` and `/health`, accepting at most 10 calls per minute and one in-flight live call. Return `429` with `Retry-After` when either bound is reached.
- **Reason:** A public endpoint must not allow bursts to hammer TMview or exhaust the free proxy allocation. The single-instance Render Blueprint makes a process-local gate sufficient without a paid datastore.
- **Evidence:** Unit tests cover window and concurrency rejection plus failure recovery. A bounded fake-backed burst of 100 concurrent `/search` calls admitted one upstream operation and rejected 99 without network traffic.
- **Trade-off:** Limits reset on restart and are not coordinated across instances. A multi-instance deployment must use a shared limiter before scaling.

## ADR-010: Use ScraperAPI's bounded HTTPS residential path

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision:** Prefer `SCRAPER_API_KEY` and route outbound requests through `https://api.scraperapi.com/` with `premium=true`, `max_cost=10`, and `keep_headers=true`. Keep `PROXY_URLS` as a legacy fallback.
- **Evidence:** One bounded HTTPS request returned live TMview JSON with 15,989 total results and 30 rows. The trial dashboard showed 20 of 5,000 credits consumed after viability testing; no further provider calls are used for automated development tests.
- **Reason:** The HTTPS endpoint preserves TLS verification, forwards the discovered POST request, and reaches TMview through provider-managed residential rotation.
- **Rejected:** ScraperAPI's raw proxy port because Node rejected its certificate chain and provider examples require disabling verification. TLS verification will not be weakened.
- **Trade-off:** Premium calls cost up to 10 credits each. `/health` uses one call; `/search` uses two because egress evidence is fetched separately. The seven-day trial must cover the required five-day availability window.
- **Local verification:** `/search?q=nike&page=1` returned HTTP `200`, 15,989 total results, 30 rows, residential egress evidence, and timestamp `2026-12-02T10:12:53.687Z`.
