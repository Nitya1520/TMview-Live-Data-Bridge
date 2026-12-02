# Decisions

## ADR-001: Use Render Free as the default deployment

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision:** Deploy one Node.js web service on Render Free with no payment method attached.
- **Reason:** Render supports ordinary authenticated HTTP proxies and, without a payment method, suspends at exhausted free limits instead of billing.
- **Trade-off:** The service sleeps after 15 minutes and may take about one minute to wake.
- **Rejected:** Standard Cloud Run Free Tier because it requires billing and can charge overages. Google Cloud Starter Tier remains an alternative only through its no-billing path.
- **Sources:** [Render Free](https://render.com/docs/free), [Google Cloud free program](https://docs.cloud.google.com/free/docs/free-cloud-features), [Google Cloud Next.js deployment paths](https://cloud.google.com/use-cases/nextjs-app-building-guide).

## ADR-002: Use Next.js with TypeScript

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision:** Use one Next.js App Router application for the API and a small static landing page.
- **Reason:** Requested by the project owner and deployable as a normal Node.js service.
- **Trade-off:** More framework/build weight than a bare Node server; no additional frontend features are planned.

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
