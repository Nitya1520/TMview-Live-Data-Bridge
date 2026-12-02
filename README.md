# TMview Live Data Bridge

A zero-cost, proxy-routed API bridge for live public trademark results from TMview.

## Status

Planning and repository governance are complete. Application implementation is pending on a feature branch.

## Planned Endpoints

- `GET /search?q=<term>&page=<n>` - live TMview results in the assignment contract.
- `GET /health` - service status and public IP observed through the same proxy path.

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
