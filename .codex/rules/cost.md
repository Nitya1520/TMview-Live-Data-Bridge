# Zero-Cost Rules

- The default deployment must not require a paid plan or an enabled pay-as-you-go overage path.
- Prefer providers that suspend or throttle at the free limit instead of billing automatically.
- Use only the free Webshare allocation unless the user explicitly approves spending.
- Do not add databases, queues, object storage, custom domains, paid monitoring, or reserved instances.
- Keep one application instance, one build pipeline, and no scheduled keep-alive traffic.
- Document every service's free limit, suspension behavior, and cost risk in `docs/decisions.md` and `docs/runbook.md`.
- Treat a normal cloud “free tier” with automatic overage billing as not guaranteed zero cost.
- Recheck official pricing immediately before deployment because free plans change.
