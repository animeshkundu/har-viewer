# Production performance report

Measured on 2026-08-01 with the production Vite build in Chromium using
`tests/acceptance/har-viewer.spec.ts`.

| Scenario | Result | Budget |
| --- | ---: | ---: |
| 2,000-entry HAR: file selection to interactive request list | 130.4 ms | < 3,000 ms |
| 2,000-entry HAR: URL filter, p95 across 20 rendered results | 13.0 ms | < 100 ms |

The browser acceptance test enforces both budgets. Filtering through 2,000
entries is applied synchronously; captures with 5,000 or more entries retain a
50 ms debounce to keep typing responsive.
