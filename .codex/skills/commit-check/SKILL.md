---
name: commit-check
description: Use immediately before creating any Git commit in this repository.
---

# Commit Check

Run this gate from the repository root immediately before committing.

1. Confirm the branch is not `main`, except for the explicitly authorized initial repository foundation commit.
2. Inspect `git status --short` and preserve unrelated user files.
3. Inspect the staged diff with `git diff --cached --check` and `git diff --cached`.
4. Confirm no PDF, HAR, ZIP, `.env`, secret, credential-bearing URL, or `tmp/` file is staged.
5. Run the focused tests for the change and the repository's full verification command when application code exists.
6. Confirm affected documentation is included.
7. Use one focused Conventional Commit message.

Stop if verification fails, the staged scope is mixed, a secret may be present, or the commit message overclaims evidence.
