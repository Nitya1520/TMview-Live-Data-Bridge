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

## Required Before Sending

- [ ] Add no-card residential proxy URLs to the ignored `.env.local` and confirm the allocation lasts at least five days.
- [ ] Run one local `/search?q=nike&page=1`; stop immediately if TMview rejects it.
- [ ] Confirm the Render account has no payment method, deploy `main`, and record the public base URL.
- [ ] Call the deployed `/health` once and `/search?q=nike&page=1` once.
- [ ] Paste sanitized observed JSON into the email template; never include proxy URLs or credentials.
- [ ] Replace the PDF limitation paragraph only if the live smoke test succeeds, then regenerate and visually inspect the PDF.
- [ ] Send before Thursday, 3 December 2026, 11:59 PM IST with subject `Take-Home Submission - Nitya Patel, <College>`.
- [ ] Record the send time and remove the service five days later.

## Final Verification

```bash
npm ci
npm run verify
git status --short
git log -1 --show-signature
```
