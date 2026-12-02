# Submission Email

> Status: API and UI deployment evidence are complete; confirm Render Billing has no payment method, replace `<College>`, and complete the final checklist before sending.

**To:** `aditya@clawlaw.in`, `claw.lawyers@gmail.com`

**Subject:** `Take-Home Submission – Nitya Patel, <College>`

Hi Team Claw,

Please find my TMview Live Data Bridge submission below.

- Dashboard: `https://tmview-live-data-bridge.onrender.com`
- Search: `https://tmview-live-data-bridge.onrender.com/search?q=nike&page=1`
- Health: `https://tmview-live-data-bridge.onrender.com/health`
- Code: `https://github.com/Nitya1520/TMview-Live-Data-Bridge`
- Write-up: attached `nitya-patel-tmview-writeup.pdf`

Example observed `/health` response:

```json
{
  "status": "ok",
  "egress_ip": "165.16.47.7"
}
```

Sanitized observed `/search?q=nike&page=1` excerpt:

```json
{
  "query": "nike",
  "page": 1,
  "total_results": 15989,
  "count": 30,
  "results": [
    {
      "name": "NIKE",
      "office": "CR",
      "status": "Registered",
      "application_number": "2002-000163",
      "nice_classes": [9],
      "applicant": "NIKE INNOVATE C.V.",
      "application_date": "2002-01-10T12:00:00.000Z",
      "st13": "CR500002002000163",
      "source_url": "https://www.tmdn.org/tmdsview-cdc/trademark/data/CR500002002000163"
    }
  ],
  "egress_ip": "183.89.245.152",
  "fetched_live_at": "2026-12-02T10:37:10.615Z"
}
```

The observed response contained 29 additional result objects omitted here for brevity.

Implementation notes: The live dashboard at `https://tmview-live-data-bridge.onrender.com` provides click-only live search, readable result cards, and pagination without making requests on page load or while typing. The service fetches TMview live on every search and routes both TMview and IP-evidence traffic through the same configured provider path. ScraperAPI manages residential exit rotation, so the reported IP is path evidence rather than a claim that both provider requests used the exact same exit. The application fails closed without proxy configuration, and secrets are environment variables that are absent from the repository.

Regards,

Nitya Patel
