# Security Rules

- Production fails closed when `PROXY_URLS` is absent, empty, malformed, or unavailable.
- Never fall back to direct outbound traffic for TMview or the IP-echo service.
- Store proxy credentials only in the hosting provider's secret environment configuration.
- Never print proxy URLs, usernames, passwords, authorization headers, upstream bodies, or stack traces in public responses.
- Redact credentials from internal error messages and structured logs.
- Validate `q`, `page`, environment configuration, IP-echo responses, and TMview responses at their trust boundaries.
- Use bounded outbound timeouts and no automatic retry loop.
- Return stable generic errors for upstream failures.
- Keep private assignment inputs ignored and out of Git history.
