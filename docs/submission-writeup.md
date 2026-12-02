# Submission Write-up

> Maximum length: 1.5 pages. Replace pending markers only with observed evidence.

## Endpoint Discovery

TMview loads results through a JSON POST request rather than the page HTML. The exact sanitized request and discovery method are documented in `docs/assignment-analysis.md`.

## What Broke First and the Fix

Pending implementation and live verification.

## Proxy and Rotation

Planned: free Webshare HTTP proxies, fail-closed application-side round robin, and `/health` IP evidence through the same path. Live evidence pending.

## Deployment and Secrets

Planned: Render Free with no payment method; proxy credentials stored as secret environment configuration and excluded from Git and logs. Live URL pending.

## Limitations

- Render Free cold starts after inactivity.
- Free shared proxy availability and TMview acceptance require live verification.
- No automatic retry or cache by design, to remain gentle and return genuinely live data.
