---
name: documentation-sync
description: Use when code, configuration, architecture, deployment, progress, limitations, or submission evidence changes in this repository.
---

# Documentation Sync

Documentation is part of the change, not a follow-up task.

## Route Changes to Documents

- Public behavior or setup: `README.md`
- Components, flow, trust boundaries, failure modes: `docs/architecture.md`
- A choice with alternatives or trade-offs: `docs/decisions.md`
- TMview discovery or request details: `docs/assignment-analysis.md`
- Current status and limitations: `docs/progress.md`
- Deployment, verification, rollback, removal: `docs/runbook.md`
- Submission evidence and narrative: `docs/submission-writeup.md`

## Workflow

1. Read the branch diff and list externally observable changes.
2. Update only the documents affected by those changes.
3. Keep commands and response examples executable and synchronized with code.
4. Mark live URLs, proxy evidence, and test results as pending until observed.
5. Keep the submission write-up within the assignment's 1.5-page limit.
6. Run link, formatting, and repository verification checks before commit.

Never invent operational evidence or copy secrets, raw HAR data, or personal email content into tracked documentation.
