# Repository Instructions

## Purpose

Build and maintain the TMview Live Data Bridge described in:

- `docs/superpowers/specs/2026-12-02-tmview-live-data-bridge-design.md`
- `docs/superpowers/plans/2026-12-02-tmview-live-data-bridge.md`

The assignment values live behavior, proxy evidence, judgment, and honest documentation. Never trade those for cosmetic complexity.

## Required Start for Every Change

Before editing tracked files:

1. Confirm the worktree is clean or identify existing user changes.
2. Checkout `main`.
3. Update it with `git pull --ff-only origin main` when a remote is available.
4. Create a branch from that updated `main` using `feat/`, `fix/`, `docs/`, `test/`, or `chore/`.
5. Read the relevant rule and project skill under `.codex/`.

Never implement feature work directly on `main`.

## Mandatory Project Rules

- `.codex/rules/security.md`
- `.codex/rules/cost.md`
- `.codex/rules/testing.md`
- `.codex/rules/documentation.md`
- `.codex/rules/git-workflow.md`

## Project Skills

- Use `tmview-protocol` when changing TMview request discovery, payloads, response mapping, or pagination.
- Use `proxy-egress` when changing outbound HTTP, proxy rotation, IP evidence, timeouts, or credential handling.
- Use `zero-cost-deployment` when changing hosting, CI resources, limits, secrets, or deployment instructions.
- Use `documentation-sync` whenever behavior, architecture, configuration, deployment, or limitations change.
- Use `commit-check` before every commit.
- Use `pr-review` after opening or updating a pull request and before merge.

## Delivery Gate

Run the repository verification command before claiming work is ready. Update the relevant documentation in the same branch. Use Conventional Commits.

After implementation:

1. Push the feature branch.
2. Open a pull request into `main`.
3. Review it using `.codex/skills/pr-review/SKILL.md`.
4. Persist findings in `.codex/reviews/pr-<number>.md`.
5. Fix Critical and Important findings and re-run verification.
6. Do not merge until checks pass, required findings are resolved, and the user explicitly approves the merge.

## Data and Safety

- Never commit the PDFs, email export, HAR, proxy URLs, credentials, or local preview files.
- Never make a direct TMview or IP-echo request when proxy configuration is absent.
- Never add caching for live TMview responses.
- Keep live development calls minimal and document how many were made.
- Use Ponytail full: the smallest complete implementation wins.
