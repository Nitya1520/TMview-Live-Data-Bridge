# PR #3 Review - API Guardrails and Final Submission Package

## Metadata

- PR: `#3 feat: protect live API and prepare submission`
- URL: `https://github.com/Nitya1520/TMview-Live-Data-Bridge/pull/3`
- Base: `main` at `72a71e3`
- Reviewed head: `25a27924e052bf3f188e9fadf32cdafafb8d7612`
- Review date: 2026-12-02

## What This Change Does

The change adds one process-wide fixed-window and concurrency gate to both live routes, stable `429` responses with `Retry-After`, bounded fake-backed burst coverage, the final submission checklist and email template, and a visually verified one-page write-up. It also records the rejected Cloudflare viability spike without adopting a second runtime or claiming live success.

## Verification Evidence

- `npm run verify`: PASS.
  - ESLint: PASS.
  - TypeScript: PASS.
  - Vitest: 6 files and 55 tests PASS.
  - Next.js production build: PASS.
- GitHub Actions `verify` check at the reviewed head: PASS.
- `git diff --check`: PASS.
- Signed commits verified locally with the configured ED25519 SSH signing key.
- Bounded stress case: 100 simultaneous fake-backed `/search` calls admitted one operation and returned `429` for 99 without external traffic.
- Generated write-up: one A4 page, visually inspected with no clipping, overlap, or illegible content.
- No live TMview, proxy, IP-echo, or Cloudflare calls were made during automated verification or review.

## Findings

### Critical

None.

### Important

None.

### Minor

None.

## Resolved Findings

1. The initial PDF paraphrased the upstream request. The reviewed head now includes the literal POST URL, key header values, exact JSON body field keys, and the no-cookie/token statement required by the assignment.
2. The email template and checklist now use the required en dash in the submission subject.

## Requirements Checklist

- Exact API shape and pagination: PASS.
- Shared rate and concurrency gate: PASS.
- Stable `429`, `Retry-After`, and no-store responses: PASS.
- Live TMview data: BLOCKED externally and honestly documented.
- Proxy-only fail-closed behavior and matching egress evidence: PASS structurally.
- Proxy rotation evidence: PASS locally; successful TMview proxy path remains blocked.
- Secrets and private inputs: PASS; no real proxy URL, credential, supplied PDF, or HAR is tracked.
- Hard-zero-cost configuration: PASS statically; a residential proxy remains unselected.
- Tests and build: PASS.
- Architecture, decisions, progress, runbook, and submission artifacts: PASS.
- Public deployment and five-day URL: BLOCKED and explicitly pending.

## Verdict

**READY**

No unresolved Critical, Important, or Minor finding remains at the reviewed head. PR #3 is ready to merge. The assignment submission itself must not be sent until a zero-cost residential proxy passes one bounded TMview search, the Render Free deployment succeeds, and the live URLs plus observed sanitized JSON replace the pending email placeholders.
