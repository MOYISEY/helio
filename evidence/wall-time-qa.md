# Exact local time — 27 December 2026

Base: dd68f8ad8bca605a88b0005eb69130c21a93e58b. Only the local time control, validation, tests, documentation and rebuilt static assets changed.

- Node 24.24.0: 37 baseline tests; 43 with the six new wall-time tests. All passed.
- npm run build: passed. Existing large-chunk warning remains.
- Actual production preview: Chromium 158.0.8127.0, Linux headless, widths 1366 and 390. The browser time zone was America/Los_Angeles while the planner used London and Astana.
- The two London 01:30 instants on 25 October 2026 were independently selectable; exported JSON preserved the selected UTC instant and offset. The nonexistent 01:30 on 29 March was rejected, preserving the previous instant. A valid time, invalid 25:00, Enter key and solar-event synchronization were checked.
- Both viewport sizes had no horizontal overflow or page errors. Russian controls were inspected at both widths. The map-mode planner still accepted exact time when all off-origin requests were blocked.
- Unit coverage also includes Lord Howe half-hour transitions, Kathmandu, Kiritimati, and malformed values.

Reproduce:
```sh
npm ci
npm test
npm run build
npm run preview -- --port 5176 --strictPort
# In another terminal:
node scripts/qa-wall-time.mjs
```

This is a local candidate, not a deployed release. No physical mobile device, Firefox, Safari or live map rendering was checked in this pass. Map calculations and external request policy did not change.
