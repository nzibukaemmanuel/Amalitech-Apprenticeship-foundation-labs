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
| US-1 — Add enumerators | `src/store.js:addEnumerator`, `POST /api/enumerators` |
| US-2 — Log daily completions | `src/store.js:logProgress`, `POST /api/enumerators/:id/progress` |
| US-3 — Summary dashboard | `src/store.js:getDashboard`, `GET /api/dashboard` |
| US-4 — Flag behind-target enumerators | `getDashboard()` flagging logic (below 80% of team's average pace) |
| US-5 — Export report | Descoped, as noted in the Sprint 2 review |
| US-6 — Health-check endpoint | `GET /health` |

## Notes

- Data is stored in memory (`src/store.js`) and resets when the server restarts —
  this keeps the assignment focused on the Agile/DevOps workflow rather than
  database setup.
- Structured `[INFO]` / `[ERROR]` console logs are written on key actions, per
  the Sprint 2 monitoring work.
- The `.github/workflows/ci.yml` file runs `npm install` and `npm test` on
  every push/PR, matching the CI pipeline described in the assignment.
