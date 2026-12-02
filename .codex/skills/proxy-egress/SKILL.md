---
name: proxy-egress
description: Use when changing outbound HTTP, proxy selection or rotation, IP-echo evidence, timeouts, retries, credential handling, or proxy-related errors in this repository.
---

# Proxy Egress

The assignment requires both TMview and IP-echo traffic to leave through the configured proxy path. Direct fallback is a correctness and honesty failure.

## Required Behavior

- Parse proxy endpoints from the secret `PROXY_URLS` value.
- Fail closed when the list is missing, empty, malformed, or unreachable.
- Select endpoints deterministically with process-local round robin; a provider-managed rotating gateway is valid as a one-element list.
- Pass a request-scoped proxy dispatcher to the HTTP client; do not change the process-wide global dispatcher.
- Apply a bounded timeout and no automatic retries.
- Redact embedded credentials from errors and logs.
- Return only the observed public IP, never proxy connection details.

## Verification

1. Write a failing test for selection, failure, timeout, or redaction behavior.
2. Use injected local fakes; automated tests never contact live services.
3. Run focused tests and the full repository verification command.
4. For final smoke testing, call the IP-echo service through the proxy first.
5. Make one TMview request only after proxy egress is proven.
6. Record observed exit IPs without recording credentials.

Stop instead of sending directly when proxy configuration or proxy connectivity fails.
