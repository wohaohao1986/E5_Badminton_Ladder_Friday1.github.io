# E5 Badminton Ladder Friday

E5 Badminton Ladder is a Node.js + Express + vanilla JavaScript tournament management app for:

- Friday Ladder
- Monday Ladder
- Opens (公开赛)

It manages player registration, ranking, group generation, match generation, score submission, and round/season transitions.

## Tech stack

- Node.js
- Express
- Vanilla JavaScript (frontend)
- JSON file persistence
- Jest (unit/integration tests)
- Playwright (E2E tests)

## Project structure

```text
src/
  server.js              # Express server + API mounting
  app.js                 # Main frontend page navigation/bootstrap
  app-scripts/
    app-*.js             # Modular ladder frontend logic
  opens.js               # Opens frontend logic
  routes/                # Express route modules
  utils/                 # Core ladder/opens algorithms + helpers
  data/                  # Local JSON storage (ignored in git for runtime data)

docs/
  ARCHITECTURE.md
  GLOSSARY.md
  ERROR_CODES.md
  PLAYWRIGHT_FAILURE_SUMMARY.md
```

## Setup

1. Install Node.js (LTS recommended): https://nodejs.org/
2. Install dependencies:

```bash
npm install
```

## Run locally

```bash
npm start
```

Default URL:

- `http://localhost:80/friday.html`
- `http://localhost:80/monday.html`
- `http://localhost:80/opens.html`

## Testing

Unit/integration tests:

```bash
npm test
```

E2E tests:

```bash
npm run test:e2e
```

## Key documentation

- [Architecture](./docs/ARCHITECTURE.md)
- [Glossary](./docs/GLOSSARY.md)
- [Error codes](./docs/ERROR_CODES.md)
- [Playwright stabilization and results](./docs/PLAYWRIGHT_FAILURE_SUMMARY.md)

## Notes

- Runtime data/log files are intentionally excluded by `.gitignore`.
- Put temporary planning/report artifacts in `docs/local-reports/` (this folder is git-ignored).
- This project currently assumes local JSON-file persistence (no external database).