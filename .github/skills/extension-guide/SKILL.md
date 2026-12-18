---
name: extension-guide
description: 'How to extend E5 Badminton Ladder safely: data model, routes, algorithms, UI, and tests.'
---

# Extension Guide Skill — E5 Badminton Ladder

Use this guide when adding features to Ladder or Opens while preserving existing behavior.

---

## 1) How to Add a New Player Field

Example field: `handedness` (`left` / `right`)

### Steps
1. Extend player creation payload handling in [src/routes/playerRoutes.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/routes/playerRoutes.js).
2. Ensure default value exists for old records (fallback during render/load).
3. Add field in admin input UI (if editable) in [src/friday.html](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/friday.html) and update submission in [src/app-scripts/app-admin.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/app-scripts/app-admin.js).
4. Persist via existing JSON write path (`safeWriteJson` in [src/utils/fileUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/fileUtils.js)).
5. Add route validation to reject invalid values.

### Code example
```javascript
// playerRoutes.js (POST /api/player)
const allowed = new Set(['left', 'right']);
const handedness = payload.handedness || 'right';
if (!allowed.has(handedness)) {
  return res.status(400).json({ error: 'INVALID_INPUT', message: 'handedness must be left or right' });
}
newP.handedness = handedness;
```

### Files to modify
- [src/routes/playerRoutes.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/routes/playerRoutes.js)
- [src/app-scripts/app-admin.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/app-scripts/app-admin.js)
- [src/friday.html](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/friday.html) and optionally [src/monday.html](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/monday.html)

### Tests to add
- Update/add route tests in [test/playerRoutes.test.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/test/playerRoutes.test.js):
  - accepts valid values
  - rejects invalid values (400)
  - preserves default when missing

### Common mistakes
- Adding field in UI only, without backend persistence.
- Forgetting backward compatibility defaults for existing JSON data.
- Skipping validation and letting free text leak into storage.

---

## 2) How to Add a New Match Type

Example match type: `challenge`

### Steps
1. Define match shape and type rules in [src/utils/dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js) (or [src/utils/pairingUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/pairingUtils.js) for Opens).
2. Add generation entry point from route layer in [src/server.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/server.js) or [src/routes/opensRoutes.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/routes/opensRoutes.js).
3. Render type-specific display in match UI modules ([src/app-scripts/app-matches.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/app-scripts/app-matches.js) or [src/opens.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/opens.js)).
4. Ensure scoring path supports this type in [src/routes/matchRoutes.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/routes/matchRoutes.js) or Opens score route.

### Code example
```javascript
// dataUtils.js
function createChallengeMatch(id, round, playerA, playerB) {
  return {
    id,
    type: 'challenge',
    round,
    team1: [playerA],
    team2: [playerB],
    score1: null,
    score2: null,
    completed: false
  };
}
```

### Files to modify
- [src/utils/dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js) and/or [src/utils/pairingUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/pairingUtils.js)
- [src/server.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/server.js) or [src/routes/opensRoutes.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/routes/opensRoutes.js)
- [src/app-scripts/app-matches.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/app-scripts/app-matches.js) or [src/opens.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/opens.js)

### Tests to add
- Unit tests for generation logic in [test/dataUtils.test.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/test/dataUtils.test.js) or [test/pairingUtils.test.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/test/pairingUtils.test.js)
- Route tests for create/update flow

### Common mistakes
- Adding new type but not including it in render/filter logic.
- Not defining scoring constraints for the new format.
- Forgetting to preserve existing `matches[]` behavior.

---

## 3) How to Add a New Report

Example report: Head-to-head summary

### Steps
1. Define report output shape (input filters + result rows).
2. Add computation helper in [src/utils/dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js) based on `matchHistory`.
3. Add API endpoint in [src/server.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/server.js) (or route module).
4. Add UI tab/button and render function in [src/app-scripts/app-season.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/app-scripts/app-season.js) or another module.

### Code example
```javascript
// dataUtils.js
function buildHeadToHead(playerIdA, playerIdB, matches) {
  const relevant = matches.filter(m =>
    m.completed &&
    ((m.team1.includes(playerIdA) || m.team2.includes(playerIdA)) &&
     (m.team1.includes(playerIdB) || m.team2.includes(playerIdB)))
  );
  return { matches: relevant.length };
}
```

### Files to modify
- [src/utils/dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js)
- [src/server.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/server.js)
- relevant frontend module (usually [src/app-scripts/app-season.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/app-scripts/app-season.js))

### Tests to add
- Unit tests for report calculator with edge cases:
  - no matches
  - partial/incomplete matches
  - cross-season separation
- Route test for response shape

### Common mistakes
- Calculating from `matches[]` (current round only) instead of historical store.
- Mixing seasons in one report unintentionally.
- Returning unescaped strings into `innerHTML`.

---

## 4) How to Modify Ranking Algorithm

### Current logic location
- Core ranking + re-enable behavior: `rerankPlayer(...)` in [src/utils/dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js)
- Round-end rank transitions: `finishRound()` in [src/utils/dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js)

### Steps
1. Identify whether change is:
   - immediate rank assignment (`rerankPlayer`) or
   - round-finish movement (`finishRound`).
2. Update logic in smallest safe scope.
3. Preserve season history writes and rank uniqueness (`sortPlayersByRanking()`).
4. Verify admin enable/disable explanation path still matches returned `rankingInfo`.

### Code example
```javascript
// dataUtils.js (rerankPlayer return reason)
reason = typeof player.avgRankInCat === 'number'
  ? { reason: 'avgRank', avgRankInCat: player.avgRankInCat }
  : { reason: 'noHistory' };
```

### Files to modify
- [src/utils/dataUtils.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/utils/dataUtils.js)
- related UI explanation in [src/app-scripts/app-admin.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/app-scripts/app-admin.js) if reason payload changes

### Tests to add
- Regression tests in [test/dataUtils.test.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/test/dataUtils.test.js):
  - same-round restore
  - different-round return
  - no-history return
- Route payload test in [test/playerRoutes.test.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/test/playerRoutes.test.js)

### Common mistakes
- Breaking rank stability for inactive players.
- Forgetting to keep returned reason fields in sync with frontend explanation.
- Not testing both Friday and Monday category contexts.

---

## 5) How to Add a New API Endpoint

### Steps
1. Choose route file:
   - Ladder shared endpoints in [src/server.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/server.js)
   - Player/match-specific in [src/routes/playerRoutes.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/routes/playerRoutes.js) / [src/routes/matchRoutes.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/routes/matchRoutes.js)
   - Opens in [src/routes/opensRoutes.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/src/routes/opensRoutes.js)
2. Validate required fields first.
3. Execute business logic via utility functions.
4. Persist updates before responding.
5. Log meaningful actions with `logToFile()`.
6. Add tests for success + validation + not found + server error.

### Code example
```javascript
app.put('/api/example', (req, res) => {
  const { playerId } = req.body;
  if (!playerId) {
    return res.status(400).json({ error: 'MISSING_FIELD', message: 'playerId is required' });
  }
  try {
    logToFile(`Request to /api/example for ${playerId}`);
    return res.json({ success: true, message: 'Done' });
  } catch (error) {
    logToFile(`Error in /api/example: ${error.message}`);
    return res.status(500).json({ error: 'INTERNAL_ERROR', message: error.message });
  }
});
```

### Files to modify
- One route file + one utility file + one frontend call site
- relevant test file under [test/](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/test)

### Tests to add
- Happy path
- Missing required field (400)
- Missing target object (404)
- Unexpected error (500)

### Common mistakes
- Implementing route logic directly in frontend without API.
- Returning non-standard response shapes.
- Skipping logging and making debugging hard.

---

## Implementation Checklist (Quick)

- [ ] Input validation at route boundary
- [ ] `logToFile()` on meaningful server operations
- [ ] Persistence before response
- [ ] Frontend re-sync after mutation (`syncDataFromServer()`)
- [ ] Focused regression tests added
- [ ] `npm test` passes

