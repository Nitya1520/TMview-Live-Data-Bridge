# Interactive Search UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a credit-safe inline trademark search form and readable live result cards to the deployed homepage.

**Architecture:** Keep `app/page.tsx` as the server-rendered shell and add one client component for interactive state. Put fetch URL construction and response/error handling in a small tested helper; reuse the existing `/search` API and `SearchResponse` types.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 6, Vitest, existing CSS.

**Spec:** `docs/superpowers/specs/2026-12-02-interactive-search-ui-design.md`

## Global Constraints

- No automatic live call, retry, cache, analytics, dependency, or separate IP-evidence request.
- One explicit submit or pagination action produces one same-origin `/search` call.
- Preserve the API route, server-side validation, shared rate limiter, proxy behavior, response shape, and no-store headers.
- Retain accessible labels, focus states, status announcements, disabled loading controls, and responsive layout.

## Review Focus

- Spaces, Unicode, and reserved characters in queries must be URL encoded exactly once.
- `429` and other API errors must show the public error message without rendering stale data as current.
- Malformed successful JSON must become a controlled UI error rather than crash rendering.
- Repeated clicks while loading must not create concurrent browser requests.
- Pagination must retain the submitted query and stay within pages 1 through 10,000.

---

### Task 1: Tested browser search boundary

**Files:**
- Create: `src/search-ui.ts`
- Create: `tests/search-ui.test.ts`

**Interfaces:**
- Consumes: `SearchResponse` from `src/tmview.ts` and an injected `(input: string) => Promise<Response>` request function.
- Produces: `fetchLiveSearch(query: string, page: number, request?: SearchRequest): Promise<SearchResponse>`.

- [x] **Step 1: Write failing tests** for exact encoded URL and success data, public `429` message propagation, and malformed success rejection.
- [x] **Step 2: Run `npm test -- tests/search-ui.test.ts`** and observe failures because the module does not exist.
- [x] **Step 3: Implement the minimal helper** using `URLSearchParams`, one GET request, public-safe error extraction, and a narrow success-shape guard.
- [x] **Step 4: Run the targeted test and full `npm test`**; require all tests to pass with zero network access.

### Task 2: Inline homepage experience and synchronized evidence

**Files:**
- Create: `app/live-search.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Modify: `README.md`
- Modify: `docs/architecture.md`
- Modify: `docs/progress.md`
- Modify: `docs/runbook.md`
- Modify: `docs/submission-writeup.md`
- Modify: `docs/final-submission-checklist.md`
- Modify: `output/pdf/nitya-patel-tmview-writeup.pdf`

**Interfaces:**
- Consumes: `fetchLiveSearch` from Task 1 and the existing `SearchResponse` result fields.
- Produces: `<LiveSearch />`, embedded once on the homepage.

- [x] **Step 1: Implement the client component** with labeled query/page inputs, explicit submit, loading/error/empty states, result metadata/cards, and bounded previous/next controls.
- [x] **Step 2: Embed it on the homepage and extend existing CSS** for accessible responsive form, metadata, status badges, cards, and focus states.
- [x] **Step 3: Synchronize documentation and regenerate the one-page PDF** without claiming new live evidence or making a live request.
- [x] **Step 4: Run `npm run verify`, `git diff --check`, and a local static homepage request**; require lint, typecheck, all tests, production build, and visible search-form markup to pass.
- [ ] **Step 5: Commit with SSH signing, update PR #5, persist the re-review, and request owner merge.**
