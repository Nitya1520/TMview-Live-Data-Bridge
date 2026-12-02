# Submission Email

> Status: not ready to send until the pending live evidence is observed.

**To:** `aditya@clawlaw.in`, `claw.lawyers@gmail.com`

**Subject:** `Take-Home Submission – Nitya Patel, <College>`

Hi Team Claw,

Please find my TMview Live Data Bridge submission below.

- Search: `[PUBLIC_BASE_URL]/search?q=nike&page=1`
- Health: `[PUBLIC_BASE_URL]/health`
- Code: `https://github.com/Nitya1520/TMview-Live-Data-Bridge`
- Write-up: attached `nitya-patel-tmview-writeup.pdf`

Example observed `/health` response:

```json
[PASTE_SANITIZED_OBSERVED_JSON]
```

Example observed `/search?q=nike&page=1` response:

```json
[PASTE_SANITIZED_OBSERVED_JSON]
```

Implementation notes: the service fetches TMview live on every call and routes both TMview and IP-evidence traffic through the same configured provider path. ScraperAPI manages residential exit rotation, so the reported IP is path evidence rather than a claim that both provider requests used the exact same exit. The application fails closed without proxy configuration, and secrets are environment variables that are absent from the repository.

Regards,

Nitya Patel
