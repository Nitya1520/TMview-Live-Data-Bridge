# TMview Live Data Bridge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver a hard-zero-cost, live TMview search bridge in Next.js on Render Free, with rotating proxy egress, exact API responses, tests, CI, documentation, and a disciplined PR workflow.

**Architecture:** One stateless Next.js App Router service exposes `/`, `/search`, and `/health`. Route handlers call focused domain functions; all external calls use an injected proxy-capable client, fail closed without proxy configuration, disable caching, and normalize TMview's live response into the assignment contract.

**Tech Stack:** Node.js 26 LTS, Next.js App Router, React, TypeScript, `undici` proxy dispatcher, Vitest, ESLint, Render Free, Webshare HTTP proxies, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-02-tmview-live-data-bridge-design.md`

## Global Constraints

- One live TMview request per `/search` call; no fixtures or response cache in production.
- Every TMview and IP-echo call must use a configured proxy; production fails closed when `PROXY_URLS` is absent.
- Default page is `1`; TMview page size is exactly `30`.
- Do not log, commit, return, or document proxy credentials.
- Default outbound timeout is 12 seconds and default polite delay is 250 ms; no automatic retries.
- Hosting must use Render Free without a payment method so free-limit exhaustion suspends service instead of billing.
- The raw PDFs, email export, HAR, `.codex` example, ZIP, local previews, and `.env*` files are not committed.
- Avoid unrelated abstractions and infrastructure; add a dependency only when it removes more risk/code than it introduces.
- All behavior changes use tests first, all commits use Conventional Commits, and documentation changes land with the behavior they describe.

## Review Focus

- `q` is missing, blank, over 200 characters, or contains Unicode: return a deterministic `400` or preserve valid text without mangling it; Task 3 route tests pin this.
- `page` is missing, zero, negative, decimal, non-numeric, or above 10,000: default only when missing and reject every invalid value; Task 3 parser tests pin this.
- TMview returns an error, times out, or changes shape: never emit partial/fabricated results or leak the upstream body; Tasks 2 and 3 tests pin this.
- A proxy is missing, malformed, or unavailable: never fall back to direct egress; Tasks 2 and 4 tests pin this.
- Concurrent requests rotate proxies without corrupting selection and never expose credentials in logs/errors; Task 2 tests pin selection and redaction.

---

## Planned File Map

```text
AGENTS.md                                  repository-wide agent contract
.agents/README.md                          role and workflow guide
.codex/rules/{security,cost,testing,documentation,git-workflow}.md
.codex/commands/{prepare-change,review-pr,fix-review,sync-docs}.md
.codex/skills/*/SKILL.md                   project-specific repeatable workflows
.codex/reviews/.gitkeep                    review-report destination
.github/workflows/ci.yml                   verification gate
.github/pull_request_template.md           evidence-oriented PR template
.gitignore / .gcloudignore                 local, secret, and research exclusions
app/page.tsx                               static reviewer landing page
app/layout.tsx / app/globals.css           minimal accessible document shell
app/search/route.ts                        `/search` HTTP adapter
app/health/route.ts                        `/health` HTTP adapter
src/config.ts                              fail-closed environment parsing
src/proxy.ts                               proxy selection and proxied request
src/tmview.ts                              live request and response normalization
src/http.ts                                stable success/error response helpers
tests/*.test.ts                            domain and route contract tests
README.md                                  operator and reviewer entry point
docs/{architecture,decisions,assignment-analysis,progress,submission-writeup,runbook}.md
```

### Task 1: Repository governance, agent context, and documentation baseline

**Files:**
- Create: `.gitignore`, `.gcloudignore`, `AGENTS.md`, `.agents/README.md`
- Create: `.codex/rules/security.md`, `.codex/rules/cost.md`, `.codex/rules/testing.md`, `.codex/rules/documentation.md`, `.codex/rules/git-workflow.md`
- Create: `.codex/commands/prepare-change.md`, `.codex/commands/review-pr.md`, `.codex/commands/fix-review.md`, `.codex/commands/sync-docs.md`, `.codex/reviews/.gitkeep`
- Create: `.codex/skills/tmview-protocol/SKILL.md`, `.codex/skills/proxy-egress/SKILL.md`, `.codex/skills/zero-cost-deployment/SKILL.md`, `.codex/skills/documentation-sync/SKILL.md`, `.codex/skills/commit-check/SKILL.md`, `.codex/skills/pr-review/SKILL.md`
- Create: `README.md`, `docs/architecture.md`, `docs/decisions.md`, `docs/assignment-analysis.md`, `docs/progress.md`, `docs/submission-writeup.md`, `docs/runbook.md`

**Interfaces:**
- Consumes: the approved design and supplied assignment/HAR research.
- Produces: rules and documents every later task must update; `AGENTS.md` routes agents to the relevant `.codex` rule and skill.

- [ ] **Step 1: Write the repository exclusion policy**

Add explicit patterns for `.env*` (while allowing `.env.example`), `.DS_Store`, `node_modules`, `.next`, coverage, raw PDFs, HAR files, `claude.zip`, the legacy `.claude/`, and `tmp/` to `.gitignore`; keep the new project-specific `.codex/` tracked.

- [ ] **Step 2: Verify research and secrets are excluded**

Run: `git status --short --ignored`
Expected: the raw PDFs, HAR, legacy ZIP, previews, and any `.env` appear as ignored; `.codex/`, design, and plan remain visible.

- [ ] **Step 3: Create the agent operating contract and focused rules**

`AGENTS.md` must require: read the spec/plan, use Ponytail full, use tests first for behavior, update docs with code, never bypass proxy egress, never expose secrets, run verification before completion, use feature branches and Conventional Commits, ask before push/PR/merge, persist reviews, and reject unrelated work.

- [ ] **Step 4: Create the project-specific skills and commands**

Each `SKILL.md` gets valid frontmatter, a narrow trigger, exact source files, a checklist, verification commands, and explicit stop conditions. Commands orchestrate skills without embedding credentials or repository-specific absolute paths.

- [ ] **Step 5: Validate every skill file structurally**

Run: `find .codex/skills -name SKILL.md -print -exec sed -n '1,20p' {} \;`
Expected: six skills, each with frontmatter and no absolute path or copied TMview-Live-Data-Bridge instruction.

- [ ] **Step 6: Create the documentation baseline**

Seed architecture, decision ADR-001 (Render Free), ADR-002 (Next.js), ADR-003 (proxy fail-closed), assignment analysis, progress, write-up template, and runbook from the approved design. Mark unverified live evidence as pending.

- [ ] **Step 7: Configure the Git remote for the authorized initial foundation**

Run: `git remote add origin https://github.com/Nitya1520/TMview-Live-Data-Bridge.git` only if `origin` is absent and confirm the unborn branch is `main`.
Expected: `git remote -v` shows the supplied repository and `git branch --show-current` prints `main`.

- [ ] **Step 8: Commit the foundation**

```bash
git add .gitignore .gcloudignore AGENTS.md .agents .codex README.md docs
git commit -m "docs: establish project plan and agent workflow"
git push -u origin main
```

### Task 2: Next.js scaffold, configuration, and proxy-only HTTP client

**Files:**
- Create: `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `vitest.config.ts`, `.env.example`
- Create: `src/config.ts`, `src/proxy.ts`, `tests/config.test.ts`, `tests/proxy.test.ts`
- Modify: `README.md`, `docs/decisions.md`, `docs/progress.md`

**Interfaces:**
- Consumes: `PROXY_URLS`, `OUTBOUND_TIMEOUT_MS`, `POLITE_DELAY_MS`, `IP_ECHO_URL`.
- Produces: `loadConfig(env): AppConfig`, `createProxyPool(urls): ProxyPool`, `ProxyPool.next(): { dispatcher, slot }`, and `proxiedJson<T>(input, init, proxyPool, timeoutMs): Promise<T>`.

- [ ] **Step 0: Start the implementation branch from remote main**

Run: `git checkout main && git pull --ff-only origin main && git switch -c feat/live-tmview-api`
Expected: the current branch is `feat/live-tmview-api` based on the pushed foundation.

- [ ] **Step 1: Scaffold the minimal Next.js TypeScript project**

Use the latest stable Next.js release compatible with Node.js 26, App Router, ESLint, no Tailwind, `src/` disabled, npm, and import alias `@/*`. Record exact installed versions in `package-lock.json` and `docs/decisions.md`.

- [ ] **Step 2: Add the verification scripts**

Define `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:watch`, and `verify` where `verify` runs lint, typecheck, tests, and build.

- [ ] **Step 3: Write failing configuration tests**

Tests assert `loadConfig` rejects missing/blank/malformed `PROXY_URLS`, never falls back to direct egress, accepts one or more HTTP(S) proxy URLs, and applies `12000`/`250` defaults only to non-secret settings.

- [ ] **Step 4: Run configuration tests to verify RED**

Run: `npm test -- tests/config.test.ts`
Expected: FAIL because `src/config.ts` does not exist.

- [ ] **Step 5: Implement `loadConfig(env: NodeJS.ProcessEnv): AppConfig`**

Return immutable normalized settings; redact proxy URLs in all error text and never export raw credentials for logging.

- [ ] **Step 6: Run configuration tests to verify GREEN**

Run: `npm test -- tests/config.test.ts`
Expected: PASS.

- [ ] **Step 7: Write failing proxy pool tests**

Tests assert deterministic round-robin selection, one-element provider-managed rotation support, timeout abort, malformed JSON rejection, and errors that contain neither proxy username nor password.

- [ ] **Step 8: Run proxy tests to verify RED**

Run: `npm test -- tests/proxy.test.ts`
Expected: FAIL because `src/proxy.ts` does not exist.

- [ ] **Step 9: Implement the proxy pool and proxied JSON client**

Use `undici.ProxyAgent` per configured endpoint and pass its dispatcher to `undici.request`; do not modify the global dispatcher and do not retry.

- [ ] **Step 10: Run focused and project checks**

Run: `npm test -- tests/config.test.ts tests/proxy.test.ts && npm run typecheck`
Expected: all tests PASS and TypeScript exits 0.

- [ ] **Step 11: Commit**

```bash
git add package.json package-lock.json next.config.ts tsconfig.json eslint.config.mjs vitest.config.ts .env.example src tests README.md docs
git commit -m "feat: add fail-closed proxy client"
```

### Task 3: TMview search integration and exact `/search` contract

**Files:**
- Create: `src/tmview.ts`, `src/http.ts`, `app/search/route.ts`
- Create: `tests/tmview.test.ts`, `tests/search-route.test.ts`
- Modify: `docs/architecture.md`, `docs/assignment-analysis.md`, `docs/progress.md`

**Interfaces:**
- Consumes: `proxiedJson`, `ProxyPool`, config, query parameters `q` and `page`.
- Produces: `parseSearchParams(url): SearchInput`, `normalizeTrademark(raw): SearchResult`, `searchTmview(input, deps): Promise<SearchResponse>`, and `GET(request): Promise<Response>`.

- [ ] **Step 1: Write failing search-input and normalization tests**

Assert the exact Review Focus cases; assert all nine required result fields, first applicant selection, empty applicant fallback, numeric nice classes, encoded ST13 source URL, `count === results.length`, and the assignment's snake_case keys.

- [ ] **Step 2: Run domain tests to verify RED**

Run: `npm test -- tests/tmview.test.ts`
Expected: FAIL because `src/tmview.ts` does not exist.

- [ ] **Step 3: Implement the TMview domain functions**

Send one POST to `/tmview/api/search/results?translate=true` with page, page size `30`, criteria `C`, `basicSearch`, and only the required fields. Set `Accept`, `Content-Type`, `Origin`, `Referer`, and a transparent application `User-Agent`; perform the configured polite delay before the request.

- [ ] **Step 4: Run domain tests to verify GREEN**

Run: `npm test -- tests/tmview.test.ts`
Expected: PASS.

- [ ] **Step 5: Write failing `/search` route tests**

Inject the search dependency and assert: exact `200` response shape, page default, deterministic `400` errors, `Cache-Control: no-store`, upstream error mapping to `502`, timeout mapping to `504`, and no upstream body/credential leakage.

- [ ] **Step 6: Run route tests to verify RED**

Run: `npm test -- tests/search-route.test.ts`
Expected: FAIL because `app/search/route.ts` does not exist.

- [ ] **Step 7: Implement `/search` as a thin HTTP adapter**

Keep validation and TMview mapping in `src/tmview.ts`; route code selects dependencies, creates the stable response, and logs only safe metadata.

- [ ] **Step 8: Run focused checks**

Run: `npm test -- tests/tmview.test.ts tests/search-route.test.ts && npm run typecheck`
Expected: PASS and TypeScript exits 0.

- [ ] **Step 9: Commit**

```bash
git add app/search src tests docs
git commit -m "feat: serve live TMview search results"
```

### Task 4: Proxy-evidence health route and reviewer landing page

**Files:**
- Create: `app/health/route.ts`, `app/page.tsx`, `app/layout.tsx`, `app/globals.css`
- Create: `tests/health-route.test.ts`
- Modify: `README.md`, `docs/architecture.md`, `docs/progress.md`

**Interfaces:**
- Consumes: `proxiedJson`, `ProxyPool`, `IP_ECHO_URL`, config.
- Produces: `/health` response `{ status: "ok", egress_ip: string }` and a static `/` page with curl examples.

- [ ] **Step 1: Write failing health route tests**

Assert success uses the injected proxied client, missing/malformed IP data returns `503`, proxy failure never falls back to direct fetch, response is not cached, and public errors do not contain credentials.

- [ ] **Step 2: Run health tests to verify RED**

Run: `npm test -- tests/health-route.test.ts`
Expected: FAIL because `app/health/route.ts` does not exist.

- [ ] **Step 3: Implement the health route**

Validate the IP echo JSON contains a non-empty IP string and return the exact assignment shape only on success.

- [ ] **Step 4: Run health tests to verify GREEN**

Run: `npm test -- tests/health-route.test.ts`
Expected: PASS.

- [ ] **Step 5: Implement the static landing page**

Show purpose, endpoint contracts, copyable curl examples, live-data/proxy disclosure, and repository link. It must not automatically invoke TMview or the health endpoint.

- [ ] **Step 6: Verify accessibility and production build**

Run: `npm run lint && npm run typecheck && npm test && npm run build`
Expected: all commands exit 0 and Next.js lists `/`, `/search`, and `/health`.

- [ ] **Step 7: Commit**

```bash
git add app tests README.md docs
git commit -m "feat: expose proxy health evidence"
```

### Task 5: CI, hard-zero deployment contract, and operational documentation

**Files:**
- Create: `.github/workflows/ci.yml`, `.github/pull_request_template.md`
- Create or modify: `next.config.ts`, `render.yaml`, `README.md`, `docs/runbook.md`, `docs/decisions.md`, `docs/progress.md`, `.codex/skills/zero-cost-deployment/SKILL.md`

**Interfaces:**
- Consumes: npm verification scripts and runtime environment contract.
- Produces: required GitHub check `verify`, reproducible Render Free deployment configuration, cost guardrails, smoke-test/rollback procedure.

- [ ] **Step 1: Configure Render's Node build and start contract**

Use `npm ci && npm run build`, `npm start`, the platform `PORT`, and a Free web service in `render.yaml`. Omit a Dockerfile unless a verified native-runtime incompatibility requires it.

- [ ] **Step 2: Add the GitHub Actions verification gate**

Use Node.js 26, `npm ci`, and `npm run verify`; grant read-only repository permissions and enable npm caching.

- [ ] **Step 3: Add the PR template**

Require summary, linked plan/decision, tests, documentation changes, security/proxy review, cost impact, live-call count, and rollback notes.

- [ ] **Step 4: Complete Render Free setup and cost controls in the runbook**

Document GitHub-connected Render deployment, Free instance selection, no payment method, secret environment entry, published limits, cold-start behavior, suspension behavior, rollback, and no committed secret values.

- [ ] **Step 5: Verify a local production server**

Run: `npm run build && PORT=8080 npm start`
Expected: server listens on `8080`; with no proxy secret, `/health` and `/search` fail closed rather than sending direct traffic.

- [ ] **Step 6: Run the full gate**

Run: `npm run verify`
Expected: lint, typecheck, tests, and production build all pass.

- [ ] **Step 7: Commit**

```bash
git add .github next.config.ts README.md docs .codex
git commit -m "ci: add verification and deployment guardrails"
```

### Task 6: Gentle live verification and submission evidence

**Files:**
- Modify: `README.md`, `docs/assignment-analysis.md`, `docs/progress.md`, `docs/submission-writeup.md`, `docs/runbook.md`
- Create: `docs/examples/health.json`, `docs/examples/search-nike-page-1.json`

**Interfaces:**
- Consumes: user-supplied Webshare and Google Cloud credentials, deployed URL.
- Produces: verified live endpoints, sanitized example responses, observed proxy rotation evidence, final limitations.

- [ ] **Step 1: Validate proxy egress locally without TMview**

Run exactly two IP-echo requests through different proxy selections.
Expected: both return valid public IPs; record whether they differ without recording credentials.

- [ ] **Step 2: Make one gentle local TMview call**

Run one `/search?q=nike&page=1` request through the proxy.
Expected: `200`, `count <= 30`, non-zero live timestamp, required fields, and no fixture path.

- [ ] **Step 3: Deploy one Render Free revision**

Use the runbook with a Free web service, no payment method, public HTTPS URL, and secret environment entry through the dashboard. Do not place the proxy URL in Git or shell history.

- [ ] **Step 4: Smoke-test the deployed service gently**

Call `/health` once and `/search?q=nike&page=1` once.
Expected: exact response shapes and the health/search egress IPs correspond to configured proxy exits, not Render.

- [ ] **Step 5: Save sanitized evidence and finish the write-up**

Store example JSON with no credentials or personal data. Complete endpoint discovery, first failure/fix, proxy strategy/evidence, deployment/secrets, limitations, and exact live URLs within 1.5 pages.

- [ ] **Step 6: Verify five-day operation guidance**

Record submission time, five-day removal date, how to check Render/environment availability, and how to remove the service afterward. Do not add artificial keep-alive traffic.

- [ ] **Step 7: Run final verification**

Run: `npm run verify && git diff --check && git status --short`
Expected: verification passes, no whitespace errors, and only intended evidence/docs are modified.

- [ ] **Step 8: Commit**

```bash
git add README.md docs
git commit -m "docs: add deployment and submission evidence"
```

### Task 7: Pull request, independent review, and controlled merge

**Files:**
- Create on review: `.codex/reviews/pr-<number>.md`
- Modify as findings require: only files named by review findings, plus affected tests/docs.

**Interfaces:**
- Consumes: complete feature branch, verification output, GitHub authentication.
- Produces: reviewed PR with passing CI, resolved findings, squash-merge-ready commit.

- [ ] **Step 1: Perform the pre-PR commit gate**

Run: `npm run verify && git diff main...HEAD --check && git log --oneline main..HEAD`
Expected: green gate, clean diff, Conventional Commits only, no secrets or research inputs tracked.

- [ ] **Step 2: Ask before remote mutation**

Present branch, commits, test evidence, known limitations, and proposed PR title/body. Ask the user to authorize push and PR creation.

- [ ] **Step 3: Push and open the PR after authorization**

Use `gh pr create` with a Conventional Commit title and the repository PR template. Never push directly to `main`.

- [ ] **Step 4: Review the PR and persist findings**

Use the repository PR-review skill plus the Superpowers requesting-code-review workflow. Store Critical/Important/Minor findings with file:line, risk, fix, and status in `.codex/reviews/pr-<number>.md`.

- [ ] **Step 5: Fix findings with tests and re-review**

Critical/Important findings require a failing test when behavioral, a focused fix, full verification, a Conventional Commit, and reviewer confirmation. Do not merge with unresolved Critical/Important findings.

- [ ] **Step 6: Ask before merge**

Report CI state, review resolution, live endpoint status, and squash commit title. Ask the user to authorize merge.

- [ ] **Step 7: Squash merge after authorization**

Use `gh pr merge --squash --delete-branch` only after required checks pass and approval is explicit.

## Plan Self-Review

- Spec coverage: every assignment deliverable, proxy requirement, deployment concern, documentation file, agent configuration, and Git/PR checkpoint has an owning task.
- Step scan: setup is folded into the component that needs it; behavioral tasks each have RED/GREEN verification and a reviewable commit.
- Type consistency: config feeds one proxy pool; the same pool/client feeds both TMview and IP echo; HTTP routes consume domain functions without duplicating mapping.
- Review Focus: all five named failure classes have explicit tests in Tasks 2–4.
- Proportion: the plan is detailed because it also establishes the repository operating model; implementation remains one stateless app with three routes and three focused domain modules.
