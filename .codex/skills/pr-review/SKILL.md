---
name: pr-review
description: Use after opening or updating a pull request for this repository and before approving or merging it.
---

# Pull Request Review

Review connected behavior, not only changed lines. Do not modify code during the review pass.

## Collect Evidence

1. Read PR title, body, base/head branches, changed files, commits, checks, and complete diff.
2. Read the approved design, plan, relevant decisions, and any existing report for this PR.
3. Trace callers and consumers of changed functions, routes, configuration, and documentation.
4. Run the full repository verification command on the PR head.
5. For proxy or TMview changes, explicitly check fail-closed behavior, live-call count, credential redaction, cache prevention, timeouts, and exact response mapping.
6. For deployment changes, run the zero-cost decision gate and reject automatic paid overage paths.

## Findings

Save `.codex/reviews/pr-<number>.md` with:

- PR metadata and reviewed commit SHA.
- Verification commands and exact results.
- Findings grouped as Critical, Important, and Minor.
- For each finding: `file:line`, observable impact, evidence, and smallest safe fix.
- A requirements checklist covering API shape, live data, proxy rotation/evidence, secrets, cost, tests, documentation, and deployment.
- Final verdict: `BLOCK`, `CHANGES REQUESTED`, or `READY`.

Critical means security exposure, fabricated/direct egress, data loss, or unusable core behavior. Important means a requirement, edge case, deployment, or maintainability failure likely to affect evaluation. Minor means non-blocking polish.

Do not mark `READY` with unresolved Critical or Important findings, failing checks, unverified cost assumptions, or missing required documentation. After fixes, review the new head SHA and update the report with resolution evidence.
