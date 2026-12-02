# Assignment Analysis

## Required Delivery

- Live `GET /search?q=<term>&page=<n>` with the exact response shape.
- Live `GET /health` with the proxy exit IP.
- Outbound proxy support with rotation.
- Public deployed URL available for five days.
- Code and a write-up no longer than 1.5 pages.

## Network Discovery

The supplied HAR shows TMview loading result data separately from the HTML page:

- `POST https://www.tmdn.org/tmview/api/search/results?translate=true`
- JSON content type and ordinary same-origin browser headers
- No login, authorization token, or cookie
- Search body fields include `page`, `pageSize: "30"`, `criteria: "C"`, `basicSearch`, and selected result fields
- Response fields include `page`, `totalPages`, `totalResults`, and `tradeMarks`

The first recorded `nike` response reported 15,989 total results and 30 rows. This is research evidence, not a fixture or expected live total.

The implementation sends only `ST13`, `tmName`, `tmOffice`, `applicationNumber`, `applicationDate`, `tradeMarkStatus`, `niceClass`, and `applicantName`; it does not reproduce TMview's facet or detail calls.

## Required Mapping

| Public field | TMview field |
| --- | --- |
| `name` | `tmName` |
| `office` | `tmOffice` |
| `status` | `tradeMarkStatus` |
| `application_number` | `applicationNumber` |
| `nice_classes` | `niceClass` |
| `applicant` | first `applicantName` value |
| `application_date` | `applicationDate` |
| `st13` | `ST13` |
| `source_url` | TMview detail URL derived from `ST13` |

## Judgment Constraints

- One TMview request per bridge search call.
- Small delay and bounded timeout.
- No automatic retry loop.
- No cache, hardcoded response, browser automation, or authentication bypass.
- Raw HAR and personal email/PDF inputs stay outside Git.

## Implemented Contract Evidence

- Query trimming and valid Unicode preservation are covered by tests.
- Missing, blank, or over-200-character queries return deterministic `400` errors.
- Missing page defaults to `1`; zero, negative, decimal, non-numeric, and over-10,000 values return `400`.
- Invalid upstream JSON or response shapes return generic upstream errors without bodies or proxy credentials.
- `count` is calculated from the returned rows, not trusted from upstream metadata.

Two credentialed health calls observed distinct proxy exit IPs. Successful TMview totals, search timestamps, and deployment evidence remain pending; none are fabricated from the supplied HAR.
