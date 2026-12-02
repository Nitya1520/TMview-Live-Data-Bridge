# Final Submission Checklist

Do not send the submission until every unchecked item has observed evidence. Never replace a pending item with a guess or fixture.

## Ready

- [x] Public GitHub repository: `https://github.com/Nitya1520/TMview-Live-Data-Bridge`
- [x] Exact `/search` and `/health` contracts implemented.
- [x] Pagination, normalization, proxy rotation, fail-closed behavior, and error paths tested.
- [x] Zero-cost Render Blueprint committed.
- [x] Proxy credentials excluded from Git and logs.
- [x] One-page write-up generated at `output/pdf/nitya-patel-tmview-writeup.pdf`.
- [x] Submission email template prepared at `docs/submission-email.md`.
- [x] Dashboard source includes click-only live search, accessible states, responsive result cards, and pagination without automatic provider calls.

## Required Before Sending

- [x] Add the no-card ScraperAPI key to ignored `.env.local`; the seven-day trial covers the required five-day window.
- [x] Run the bounded local verification: `/search?q=nike&page=1` returned HTTP `200`, 15,989 total results, 30 rows, residential egress evidence, and a live timestamp.
- [x] Deploy merged `main` to one Render `free` service and record `https://tmview-live-data-bridge.onrender.com`.
- [x] Call the deployed `/health` once and `/search?q=nike&page=1` once; both returned HTTP `200`.
- [x] Paste sanitized observed evidence into the email template; no proxy URLs or credentials are included.
- [x] Confirm the Render workspace (`My Workspace → Billing`) has no payment method attached (owner-confirmed 2026-12-02).
- [x] PR #5 merged (`d8f1b96`, UI commit `fcb665d`) and Render auto-deployed; root-only check on `https://tmview-live-data-bridge.onrender.com` confirmed the search form without calling a live API route.
- [x] Regenerate and visually inspect the one-page PDF after final live evidence was recorded.
- [ ] Send before Thursday, 3 December 2026, 11:59 PM IST with subject `Take-Home Submission – Nitya Patel, Charotar University of Science and Technology`.
- [ ] Record the send time and remove the service five days later.

## Final Verification

```bash
npm ci
npm run verify
git status --short
git log -1 --show-signature
```
