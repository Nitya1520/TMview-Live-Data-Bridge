# TMview Live Data Bridge Design

## Intent

Build a small, publicly reachable service that translates TMview's live trademark search response into the exact assignment contract. The submission should demonstrate endpoint discovery, safe proxy use, pagination, deployability, judgment, and clear technical communication within the four-hour time cap.

This repository is also the durable project record: future work must update its architecture, decisions, progress, and submission documentation alongside code.

## Goals

- Expose `GET /search?q=<term>&page=<n>` with the required response fields and live TMview data on every request.
- Expose `GET /health` with the public exit IP observed through the same configured proxy path.
- Route every TMview and IP-echo request through an authenticated rotating proxy.
- Deploy on a hard-zero-cost hosting configuration and keep the URL available for at least five days.
- Keep proxy credentials and other secrets out of Git history, logs, responses, and documentation.
- Provide tests, CI checks, deterministic deployment instructions, operational guidance, and an honest 1.5-page submission write-up.
- Use reviewable branches, Conventional Commits, pull requests, recorded reviews, and merge only after verification.
- Give Codex repository-local context, rules, commands, and narrowly scoped project skills comparable to the useful parts of the supplied `.codex` example.

## Non-goals

- A trademark database, cache, background job, queue, authentication system, or admin dashboard.
- Scraping TMview HTML or using a browser at runtime.
- High-volume crawling, retries that hammer TMview, or bypassing access controls.
- Multi-cloud deployment, Terraform, Kubernetes, custom domains, or paid monitoring.
- Reproducing unrelated skills and rules from the example `.codex` folder.

## Anti-goals

- Returning fixtures, stale cached data, or invented egress addresses.
- Sending direct cloud-origin requests when proxy configuration is missing or unhealthy.
- Logging proxy URLs or credentials.
- Hiding known limitations or claiming rotation without evidence.
- Adding “enterprise” layers that do not reduce a concrete risk in this assignment.

## Constraints

- Assignment time cap: four hours.
- Hosting target: Render Free without a payment method; free-limit exhaustion suspends service instead of creating a bill.
- Runtime: Next.js App Router on Node.js 26 LTS with TypeScript.
- TMview is public data and requires no login or authentication bypass.
- Fetch live data per request; response caching is disabled.
- Be gentle: one TMview search request per API request, a short configurable delay, no automatic bulk retries, and bounded timeouts.
- The public service must remain callable for five days after submission.
- The raw PDFs, email export, HAR, `.codex` example, and local preview files are research inputs and must not be published in the application repository.

## Evidence From Discovery

The supplied HAR records the result table loading with:

- Method: `POST`
- URL: `https://www.tmdn.org/tmview/api/search/results?translate=true`
- Content type: `application/json; charset=utf-8`
- Relevant headers: `Accept: application/json`, `Origin: https://www.tmdn.org`, a TMview `Referer`, and a normal browser `User-Agent`
- No cookie, login, or authorization token
- Request values: page, page size `30`, criteria `C`, basic search text, and selected result fields
- Response values: `page`, `totalPages`, `totalResults`, and `tradeMarks`

The bridge will make a single reduced result request containing only the fields needed by the assignment. It will not reproduce TMview's separate facet calls.

## Approaches Considered

### 1. Render Free + Next.js + standard HTTP proxy — selected

Render runs an ordinary Node.js web service, supports normal proxy dispatchers, and can be used without a payment method so usage cannot create a bill. Next.js is heavier than a bare Node server, but it matches the requested framework and provides Route Handlers plus a small reviewer-facing landing page without a second application.

Trade-offs: the free service spins down after 15 minutes and may take about one minute to wake. This is documented as a submission limitation; artificial keep-alive traffic is not used.

### 2. Google Cloud Starter Tier + Next.js

Google publishes a no-card Starter Tier for up to two applications deployed through AI Studio. It is a valid alternative when the account exposes that path, but normal custom-code Cloud Run deployment requires a billing account and can bill overages, so standard Cloud Run Free Tier is not treated as guaranteed zero cost.

### 3. Cloudflare Workers

Workers has a generous free allowance and excellent edge deployment. It was not selected because a conventional authenticated HTTP CONNECT proxy is not a first-class `fetch` option; implementing proxy tunneling with sockets would add risk and code unrelated to the assignment.

## System Design

```text
Reviewer
   |
   v
Render HTTPS endpoint
   |
   +-- GET /              -> minimal usage page
   +-- GET /health        -> proxy -> IP echo service
   `-- GET /search        -> validate -> gentle delay -> proxy -> TMview
                                                   |
                                                   v
                                        normalize required fields
```

The application has no persistent state. Each outbound operation chooses the next configured proxy URL using a process-local round-robin index. A provider-managed rotating gateway works as a one-element list because the provider rotates its exit IP. A list of free Webshare endpoints also works and makes application-side rotation observable.

The proxy list is supplied as `PROXY_URLS`, a comma-separated secret. Production fails closed when it is absent. The IP-echo endpoint is non-secret configuration and defaults to an HTTPS JSON service only if the chosen service is documented and verified during implementation.

## API Contract

### `GET /search?q=<term>&page=<n>`

- `q`: required after trimming; 1–200 characters.
- `page`: optional; defaults to `1`; positive base-10 integer; upper bound `10,000` to reject obvious abuse.
- Success: status `200`, required assignment JSON shape, `Cache-Control: no-store`.
- Client error: status `400`, stable `{ "error": { "code", "message" } }` shape.
- Upstream timeout/unavailable: status `502` or `504`, generic response without upstream body or credentials.

Result mapping:

- `name` <- `tmName`
- `office` <- `tmOffice`
- `status` <- `tradeMarkStatus`
- `application_number` <- `applicationNumber`
- `nice_classes` <- `niceClass`
- `applicant` <- first `applicantName` value, or an empty string
- `application_date` <- `applicationDate`
- `st13` <- `ST13`
- `source_url` <- `https://www.tmdn.org/tmdsview-cdc/trademark/data/<encoded ST13>`

The response reports `query`, normalized numeric `page`, TMview's `totalResults`, the returned array length as `count`, the normalized `results`, the IP observed through the proxy, and a UTC ISO timestamp generated after the live fetch completes.

### `GET /health`

Returns `200` with `{ "status": "ok", "egress_ip": "..." }` only when the IP-echo request succeeds through the configured proxy. Proxy failure returns `503` with the stable error shape. This is readiness, not merely process liveness, because the assignment explicitly uses it as proxy evidence.

## Failure and Safety Behavior

- Abort outbound calls after a configurable timeout, default 12 seconds.
- Do not retry automatically; one public call produces at most one TMview request and one IP-echo request.
- Enforce a small configurable delay before TMview calls, default 250 ms.
- Validate the TMview response before mapping it; malformed upstream data returns a controlled `502`.
- Never include proxy configuration in thrown public messages or logs.
- Emit concise structured logs with request ID, route, outcome, status, duration, and proxy slot index only.
- Disable Next.js caching for live routes and send `Cache-Control: no-store`.
- Use one Render Free instance and do not attach a payment method or paid add-on.

## Testing and Verification

- Unit tests cover query/page parsing, field normalization, empty optional fields, malformed upstream payloads, and proxy round-robin selection.
- Route tests inject fake outbound clients so no test hits TMview or a real proxy.
- A manual smoke test uses the configured proxy for one `/health` and one `/search` request only.
- CI runs formatting check, lint, typecheck, tests, and production build.
- Deployment verification records example responses with credentials and incidental personal data removed.

## Repository and Agent Design

The supplied `.codex` folder is reference material only. The repository will use:

- `AGENTS.md`: authoritative workflow and safety instructions.
- `.agents/README.md`: roles and collaboration conventions.
- `.codex/rules/`: security, cost, testing, documentation, and Git workflow rules.
- `.codex/commands/`: prepare-change, review-PR, fix-review, and sync-docs playbooks.
- `.codex/skills/`: only project-specific skills: TMview protocol, proxy egress, zero-cost deployment, documentation sync, commit gate, and PR review.
- `.codex/reviews/`: persisted review reports; empty directory retained with `.gitkeep`.

The root instructions will explicitly route agents to the relevant rules and skills so the repository does not depend on implicit discovery behavior.

## Git and Review Workflow

- `main` is always releasable; no direct feature commits after initialization.
- Branch names use `docs/`, `chore/`, `feat/`, or `fix/` plus a short kebab-case topic.
- Commits use Conventional Commits and remain small enough to review.
- Before a commit: inspect staged diff, run the relevant focused test, and run secret scanning on staged content.
- Before a PR: run the full verification gate and update affected documentation.
- PR creation is an explicit checkpoint; the agent asks before pushing or opening it.
- A review report is stored in `.codex/reviews/pr-<number>.md`.
- Critical and important findings must be fixed and re-reviewed before merge.
- Merge is an explicit checkpoint; the agent reports CI/review state and asks before merging.
- Preferred merge strategy: squash merge with a Conventional Commit title, then delete the remote branch.

Branch protection and required checks must be enabled in GitHub settings because repository files alone cannot enforce them.

## Documentation Set

- `README.md`: purpose, API use, local setup, tests, deployment, and live examples.
- `docs/architecture.md`: runtime components, request flow, trust boundaries, and failure behavior.
- `docs/decisions.md`: append-only architecture decision records.
- `docs/assignment-analysis.md`: requirements and HAR discovery evidence.
- `docs/progress.md`: completed, current, next, blocked, and known limitations.
- `docs/submission-writeup.md`: final 1.5-page answer aligned to the brief.
- `docs/runbook.md`: configuration, deploy, smoke test, rollback, and five-day availability checks.
- `docs/superpowers/specs/`: approved designs.
- `docs/superpowers/plans/`: executable implementation plans.

## Builder Calls

- Use a single Next.js application rather than separate frontend/backend services.
- Keep the landing page static and informational; it must never make automatic TMview calls.
- Use a direct proxy-capable HTTP client rather than changing Node's global dispatcher.
- Prefer small handwritten validation where it is clearer than adding a dependency; use schema validation for untrusted upstream JSON only if it materially reduces code or risk.
- Use Render's native Node build and start commands; add a Dockerfile only if a verified platform incompatibility requires it.

## Remaining External Inputs

Implementation can proceed without credentials by using injected fakes. Live verification and deployment require:

- A Render account with no payment method attached, or access to Google Cloud's no-card Starter Tier.
- Free Webshare proxy credentials and endpoints.
- GitHub authentication capable of pushing the supplied repository and managing PRs.

## References

- Claw Round 1 Take-Home: TMview Live Data Bridge (local research input; excluded from Git)
- [Next.js App Router Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Cloud Run pricing and free allowance](https://cloud.google.com/run/pricing)
- [Google Cloud Next.js Starter Tier and standard deployment paths](https://cloud.google.com/use-cases/nextjs-app-building-guide)
- [Webshare free proxy plan](https://www.webshare.io/pricing)
- [Webshare rotating proxy endpoint](https://help.webshare.io/en/articles/8375645-how-to-connect-through-a-rotating-proxy-endpoint)
- [Render free service limitations](https://render.com/docs/free)
- [Cloudflare Workers TCP socket considerations](https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/)
