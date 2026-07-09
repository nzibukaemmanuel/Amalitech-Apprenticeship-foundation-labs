# FieldTracker

A working implementation of the **TrackField** backlog from the Agile & DevOps
in Practice assignment. It's a small Express API with a plain HTML/JS
frontend, built story-by-story to mirror the Sprint 1 and Sprint 2 plan in
the submitted document.

## Setup

```bash
npm install
npm start
```

Then open **http://localhost:3000** in a browser.

## Run the tests

```bash
npm test
```

## Story-to-code map

| Story | Where it lives |
|---|---|
| US-1 — Add enumerators (with an optional daily target) | `src/store.js:addEnumerator`, `POST /api/enumerators` |
| US-2 — Log daily completions (tagged against the daily target) | `src/store.js:logProgress`, `POST /api/enumerators/:id/progress` |
| US-3 — Summary dashboard | `src/store.js:getDashboard`, `GET /api/dashboard` |
| US-4 — Flag behind-target enumerators | `getDashboard()`: two independent flags, see below |
| US-5 — Project report + CSV export | `src/store.js:getProjectReport`, `GET /api/report`, `GET /api/report/export` |
| US-6 — Health-check endpoint | `GET /health` |

## Overall % vs. Expected Pace vs. Daily Target

Three related-but-different numbers are used, on purpose:

- **`overallPercentage`** — total completed ÷ total target across the whole
  project. Weighted by target size, so a big-target enumerator dominates it.
- **`expectedPace`** — the plain average of each enumerator's own completion
  %, ignoring target size. Used only as the benchmark for the pace flag
  (`percentage < expectedPace × 0.8`).
- **`dailyTarget`** — an optional per-enumerator quota set at creation time.
  Each logged day is checked against it (`metDailyTarget`), independent of
  the other two numbers.

An enumerator can be flagged for either reason (`paceFlagged` or
`dailyTargetFlagged`), and the dashboard's `flagged` field is `true` if
either is true. This means someone with a small target can still get flagged
for missing their own daily quota, even if their share of the overall
project percentage is too small to move the pace comparison.

## Project Report (US-5)

- `GET /api/report` — JSON: every logged day per enumerator, plus a
  per-enumerator summary (completed, %, days logged, days behind daily
  target). Meant for reviewing performance at the end of the project.
- `GET /api/report/export` — the same data as a downloadable CSV
  (`fieldtracker-report.csv`), with a daily-log section and a summary
  section. The "Export Report" button on the dashboard links straight to
  this endpoint.

## Notes

- Data is stored in memory (`src/store.js`) and resets when the server restarts —
  this keeps the assignment focused on the Agile/DevOps workflow rather than
  database setup.
- Structured `[INFO]` / `[ERROR]` console logs are written on key actions, per
  the Sprint 2 monitoring work.
- The `.github/workflows/ci.yml` file runs `npm install` and `npm test` on
  every push/PR, matching the CI pipeline described in the assignment.
