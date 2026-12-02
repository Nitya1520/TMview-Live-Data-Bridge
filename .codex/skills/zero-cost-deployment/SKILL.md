---
name: zero-cost-deployment
description: Use when choosing or changing hosting, CI, secrets, build resources, deployment limits, monitoring, or any service that could create cost for this repository.
---

# Zero-Cost Deployment

Zero cost means no automatic paid overage path, not merely expected usage below a free allowance.

## Decision Gate

Before changing deployment:

1. Read current official pricing and limits; record the checked date and links in `docs/decisions.md`.
2. Confirm the chosen tier does not require a paid plan for this application.
3. Do not attach a payment method, or configure the provider to suspend at the free limit with a hard zero spend limit.
4. Confirm ordinary Node.js outbound HTTP through an authenticated proxy is supported.
5. Confirm the service can remain addressable for the assignment's five-day window.
6. Document cold starts, suspension behavior, bandwidth/build limits, and secret handling.

## Approved Shape

- One stateless Next.js service.
- Free Webshare shared proxies within their published free bandwidth limit.
- GitHub standard hosted runners only while the repository is public; otherwise remain inside the account's included allowance with no paid overage enabled.
- No database, queue, object store, custom domain, reserved instance, paid logging, or keep-alive monitor.

Render Free without a payment method is the default hard-zero deployment. Google Cloud Starter Tier is an acceptable alternative only when the account exposes its no-billing deployment path. A normal Google Cloud billing account with free-tier overages is not a guaranteed-zero deployment.

Stop and request a new decision if any required feature demands billing or if current official terms no longer provide a hard-zero path.
