---
name: tmview-protocol
description: Use when changing TMview request discovery, search payloads, pagination, response mapping, source URLs, or live-data evidence in this repository.
---

# TMview Protocol

Read `docs/assignment-analysis.md` and the approved design before changing the integration.

## Invariants

- Search uses `POST https://www.tmdn.org/tmview/api/search/results?translate=true`.
- Send page size `30`, criteria `C`, the normalized search term, page number, and only required result fields.
- One bridge search call produces at most one TMview request.
- Do not call facet, autocomplete, detail, or HTML endpoints unless a new approved requirement needs them.
- Do not add login, cookies, tokens, browser automation, or access-control bypasses.
- Map the assignment fields exactly and compute `count` from returned rows.
- Disable response caching and stamp `fetched_live_at` only after the live fetch succeeds.

## Change Workflow

1. Recheck the sanitized HAR evidence without committing the HAR.
2. Write or update a failing contract test using a complete hand-checked TMview fixture.
3. Make the smallest request or mapping change.
4. Run focused tests and the full repository verification command.
5. Update assignment analysis, architecture, decisions, progress, and submission documentation where affected.
6. Make no more than the minimum live calls needed to confirm the change, and record the count.

Stop if the upstream now requires authentication, presents an access challenge, or returns a materially different contract; document the observation before choosing a workaround.
