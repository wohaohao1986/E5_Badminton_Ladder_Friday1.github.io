# E5 Badminton Ladder Architecture

This document describes the current system design, data flow, and core workflows for the Ladder (Friday/Monday) and Opens features.

## 1) System Overview

The project is a file-based Node.js + Express application with vanilla JavaScript frontends:

- **Backend:** route handlers in [src/server.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/server.js), [src/routes/](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/routes)
- **Business logic:** algorithms/utilities in [src/utils/](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils)
- **Frontend:** modular browser scripts in [src/](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src), with ladder app modules under [src/app-scripts/](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/app-scripts)
- **Persistence:** JSON files in [src/data/](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/data)

## 2) High-Level Architecture

```text
┌─────────────────────────────────────────────────────────┐
│ Frontend (Browser)                                     │
│ - friday.html / monday.html + app-scripts/app-*.js    │
│ - opens.html + opens.js                               │
│ - api.js (HTTP helpers, sync)                         │
└──────────────────────────┬──────────────────────────────┘
                           │ HTTP (JSON)
                           ▼
┌─────────────────────────────────────────────────────────┐
│ Express API Layer                                      │
│ - server.js route mounting + session middleware        │
│ - routes/playerRoutes.js                               │
│ - routes/matchRoutes.js                                │
│ - routes/opensRoutes.js                                │
└──────────────────────────┬──────────────────────────────┘
                           │ function calls
                           ▼
┌─────────────────────────────────────────────────────────┐
│ Business Logic                                         │
│ - dataUtils.js (ranking, groups, rounds, seasons)     │
│ - pairingUtils.js (opens pairing plans)               │
│ - fileUtils.js (safe JSON I/O, logging)               │
└──────────────────────────┬──────────────────────────────┘
                           │ read/write
                           ▼
┌─────────────────────────────────────────────────────────┐
│ JSON Storage                                           │
│ - badminton_ladder_friday.json                         │
│ - badminton_ladder_monday.json                         │
│ - e5_opens.json                                        │
│ - opens_pair_plan.json                                 │
│ - admin_config.json                                    │
└─────────────────────────────────────────────────────────┘
```

## 3) Runtime Contexts (Friday, Monday, Opens)

### Friday Ladder
- Frontend: [src/friday.html](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/friday.html)
- API base: `/api/*`
- Categories: `huitailang` (灰太狼), `xiyangyang` (喜羊羊)
- Data file: `badminton_ladder_friday.json`

### Monday Ladder
- Frontend: [src/monday.html](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/monday.html)
- API base: `/monday/api/*` via `window.LADDER_SESSION = "/monday"`
- Categories: `100%` (百分百 regular players), `250` (senior players)
- Data file: `badminton_ladder_monday.json`

### Opens
- Frontend: [src/opens.html](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/opens.html)
- API base: `/api/opens/*`
- Data file: `e5_opens.json`
- Pair-plan file: `opens_pair_plan.json`

## 4) Request/Data Flow

### Ladder flow
Use this order for troubleshooting because it matches actual round operations:

1. **Round setup (before start)**
   - Add/edit players, set active/inactive, adjust categories/ranks.
   - Frontend calls [src/api.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/api.js) → player routes in [playerRoutes.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/routes/playerRoutes.js).
   - Ranking side effects are handled by `rerankPlayer(...)` in [dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js).

2. **Generate groups**
   - Admin triggers grouping endpoint (`/api/grouping` or `/monday/api/grouping`) from [server.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/server.js).
   - Group allocation logic runs in `generateGroups()` in [dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js).

3. **Generate matches**
   - Admin triggers `/api/generateMatch` (or combined `/api/generateGroupsAndMatches`).
   - Match construction uses `generateMatches()` / `generateGroupsAndMatches()` in [dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js).

4. **Play + submit scores**
   - Users submit scores via score UI; writes go to [matchRoutes.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/routes/matchRoutes.js).
   - Current-round match state remains in `matches[]` until round close.

5. **Finish round (round end)**
   - Admin triggers `/api/finishRound`.
   - `finishRound()` in [dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js) applies promotion/relegation and rank updates.
   - Round snapshot moves to `roundHistory`; completed matches move to `matchHistory`; `groups[]` and current `matches[]` are cleared; `currentRound` increments.

6. **Re-sync and re-render**
   - Frontend calls `syncDataFromServer()` and re-renders match/ranking/history/admin modules.

At every step, persistence goes through [fileUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/fileUtils.js) (`safeReadJson`, `safeWriteJson`), and the backend responds with JSON for the UI refresh cycle.

### Opens flow
1. Browser actions in [src/opens.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/opens.js) call `/api/opens/*`.
2. [src/routes/opensRoutes.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/routes/opensRoutes.js) handles CRUD, import, and generation.
3. Pairing logic uses [src/utils/pairingUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/pairingUtils.js).
4. Data persists to `e5_opens.json`; optional plan snapshots persist to `opens_pair_plan.json`.

## 5) Frontend Component Hierarchy

```text
friday.html / monday.html
  ├─ api.js            (HTTP + auth modal + sync)
  ├─ app.js            (init + tab navigation dispatcher)
  └─ app-scripts/
      ├─ app-shared.js     (global state: data, CATEGORIES, helpers)
      ├─ app-matches.js    (match list page)
      ├─ app-admin.js      (player/group/season admin actions)
      ├─ app-ranking.js    (ranking tables + sorting)
      ├─ app-season.js     (history + season views)
      └─ app-groups.js     (group rearrangement modal)
```

```text
opens.html
  ├─ api.js
  ├─ syncDataFromServer override (opens-only fetch)
  └─ opens.js          (tabs: registration, players, pair plan, matches, scores)
```

## 6) State Management

### Browser state
- Ladder pages use global `data` from [src/app-scripts/app-shared.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/app-scripts/app-shared.js).
- Opens page uses global `dataOpens` in [src/opens.html](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/opens.html) and [src/opens.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/opens.js).
- After mutation, frontend re-fetches from server and re-renders.

### Server state/session routing
- Server is stateless between requests; truth is always in JSON files.
- `AsyncLocalStorage` in [src/utils/dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js) selects Friday vs Monday data file per request context.
- Monday routes are wrapped by middleware in [src/server.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/server.js) to bind `MONDAY_DATA_FILE`.

## 7) Data Model (Core)

### Ladder store (Friday/Monday)
- `players[]`: identity, category, active flag, ranking, stats, season history fields.
- `groups[]`: round groups with `category`, `level`, and `playerIds`.
- `matches[]`: current round matches (`completed`, scores, teams).
- `currentRound`, `currentSeason`, `seasons`.
- `roundHistory` and `matchHistory` per season.

### Opens store
- `opens[]`: each event has `id`, `name`, `date`, categories, generated groups, and matches.

## 8) Ranking and Round Algorithm Flow

### Ranking updates
- `rerankPlayer(...)` in [src/utils/dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js):
  - Handles manual rank changes.
  - Handles deactivate/reactivate logic.
  - Supports same-round restore using history anchor neighbors.
  - Falls back to average-rank/no-history placement for non-restore returns.

### Round finishing
- `finishRound()` in [src/utils/dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js):
  1. Computes per-group net-score ranking.
  2. Applies promotion/relegation transitions.
  3. Stores round snapshot in season `roundHistory`.
  4. Moves completed matches to season `matchHistory`.
  5. Clears current round groups/matches and increments round.
  6. Recomputes average ranks for future return placement.

### Stats calculation
- `calculatePlayerStats()` recalculates seasonal player stats from match history.

## 9) Opens Tournament Flow

```text
Create Opens
  -> Import players from ladder
  -> Optional manual roster/rank edits
  -> Generate groups + matches (pairing plan logic)
  -> Submit scores
  -> Persist full updated Opens object
```

## 10) Error Handling and Logging

- Server-side operations log via `logToFile()` in [src/utils/fileUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/fileUtils.js).
- Frontend catches async failures and surfaces them with alerts / `console.error`.
- Route handlers return HTTP status + JSON error/success payloads.

## 11) Static Serving and Caching

- Static assets are served by [src/server.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/server.js) with no-cache headers for reliable mobile refresh behavior.

