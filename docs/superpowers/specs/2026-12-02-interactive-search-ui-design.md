# Interactive Search UI Design

## Intent

Turn the deployed dashboard into a usable live trademark explorer without changing the existing `/search` API or spending credits automatically.

## Approved Approach

Add an inline search experience to the homepage. A user enters a trademark name and optional page, explicitly submits, and sees live results as responsive cards. This keeps the assignment in one page and reuses the stable API contract. A separate `/explore` page was rejected as unnecessary navigation, and a plain HTML form to raw JSON was rejected because it does not present results clearly.

## Behavior

- Never search on load, input, focus, or prefetch; one explicit submit or pagination click makes one `/search` request.
- Disable controls while a request is active and show an accessible loading message.
- Show stable error, empty, and rate-limit states without discarding the previous query.
- Display total results, current page, returned count, live timestamp, and provider-path egress evidence.
- Display each result's name, status, office, applicant, application number, date, Nice classes, and TMview source link.
- Previous and next buttons request adjacent pages; previous is disabled on page 1 and next is disabled when fewer than 30 rows are returned.
- Preserve the existing endpoint documentation, health link, dark visual system, mobile layout, and keyboard focus styles.

## Safety and Cost

The browser calls only the same-origin `/search` endpoint, so server-side validation, the shared one-at-a-time gate, ten-per-minute limit, fail-closed proxy behavior, and no-store headers remain authoritative. The UI adds no automatic request, retry, cache, analytics, dependency, or separate health call. Each user action therefore retains the existing maximum of two provider requests and 20 credits.

## Testing

Unit tests cover URL encoding, successful response handling, public API errors, and malformed success payloads through an injected request function. The existing API tests remain unchanged; lint, typecheck, the full Vitest suite, production build, and static homepage render verify integration without contacting Render, TMview, or ScraperAPI.
