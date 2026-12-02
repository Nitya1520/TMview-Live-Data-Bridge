# Git and Pull Request Workflow

## Branching

- Start every change from the latest `main`.
- Use `feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `test/<topic>`, or `chore/<topic>`.
- Never implement directly on `main`.

## Commits

- Use Conventional Commits: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`, or `ci:`.
- Keep commits focused and include tests and documentation required by that behavior.
- Run `.codex/skills/commit-check/SKILL.md` before committing.

## Pull Requests

- Push only the feature branch and open a PR into `main`.
- Run `.codex/skills/pr-review/SKILL.md` after opening or updating the PR.
- Save findings under `.codex/reviews/pr-<number>.md`.
- Do not merge unresolved Critical or Important findings.
- Re-run full verification after fixes.
- Ask the user before merging; prefer squash merge and delete the remote feature branch.
