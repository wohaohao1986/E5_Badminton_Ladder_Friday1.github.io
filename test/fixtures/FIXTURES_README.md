# E2E Test Fixtures

Test fixtures are sample data files used by Playwright E2E tests to simulate real application scenarios.

## Available Fixtures

### test-players.json
Sample player data for testing ladder functionality.

**Contains:** 5 test players
- 2 advanced (huitailang) players
- 2 intermediate (xiyangyang) players
- 1 inactive/drop-in player

**Usage in tests:**
```javascript
const { test } = require('@playwright/test');
const players = require('./fixtures/test-players.json');

test('test ladder with sample players', async ({ page }) => {
  const player = players[0]; // "Test Player A"
  // Use player data to populate forms, verify display, etc.
});
```

**Fields:**
- `id`: Unique player identifier
- `name`: Player name
- `category`: "huitailang" or "xiyangyang" (skill level)
- `ranking`: Current rank in category
- `active`: Whether player is active
- `isDropin`: Whether player is a drop-in guest
- `roundPlayed`: Number of rounds played
- `avgRankInCat`: Average ranking in category
- `numberOfMatchesTwentyOne`: Total 21-point matches played
- `winsTwentyOne`: Wins in 21-point matches
- `totalNetScoreTwentyOne`: Net score (points won - points lost)

### test-matches.json
Sample match data for testing match recording and scoring.

**Contains:** 3 test matches
- 2 completed matches with scores
- 1 pending match without scores

**Usage in tests:**
```javascript
const matches = require('./fixtures/test-matches.json');

test('test recording match score', async ({ page }) => {
  const match = matches[2]; // Pending match
  // Use match data to test score submission workflow
});
```

**Fields:**
- `id`: Unique match identifier
- `round`: Round number
- `groupId`: ID of group this match belongs to
- `team1`: Array of player IDs for team 1
- `team2`: Array of player IDs for team 2
- `score1`: Team 1 score (null if incomplete)
- `score2`: Team 2 score (null if incomplete)
- `completed`: Whether match has been played

### test-opens.json
Sample Opens tournament data for testing Opens feature.

**Contains:** 1 test Opens tournament
- 1 category (A)
- 2 male players
- 2 female players
- 1 sample male match

**Usage in tests:**
```javascript
const opens = require('./fixtures/test-opens.json');

test('test opens match display', async ({ page }) => {
  const tournament = opens[0]; // "AYJE2E-2026-03-08"
  // Use tournament data to test Opens UI rendering
});
```

**Fields:**
- `id`: Unique Opens ID (format: `{name}-{date}`)
- `name`: Tournament name
- `date`: Tournament date (ISO format: YYYY-MM-DD)
- `categories`: Array of skill categories
  - `id`: Category code ("A", "B", etc.)
  - `males`: Array of male player objects
  - `females`: Array of female player objects
- `groups`: Player groupings by gender
  - `males`: Array of male groups
  - `females`: Array of female groups
- `matches`: Array of match objects
  - `type`: "males", "females", or "cross"
  - `group`: Group number
  - `team1`: Player names for team 1
  - `team2`: Player names for team 2
  - `completed`: Match completion status
  - `score1`, `score2`: Match scores

## Loading Fixtures in Tests

```javascript
const { test } = require('@playwright/test');
const players = require('./fixtures/test-players.json');
const matches = require('./fixtures/test-matches.json');
const opens = require('./fixtures/test-opens.json');

test('example test with fixtures', async ({ page }) => {
  const player = players[0];
  const match = matches[0];
  const tournament = opens[0];
  
  // Use fixture data...
});
```

## Modifying Fixtures

When modifying fixtures:
1. Keep player IDs in format: `player-test-NNN`
2. Ensure all required fields are present
3. Maintain valid JSON format
4. Update all references if renaming IDs
5. Document changes in this file

## Schema Validation

Fixtures are automatically validated against the application's data schema. When adding new fixtures:
1. Run `npm test` to ensure schema compliance
2. Verify all required fields are present
3. Check data type correctness
4. Ensure referential integrity (e.g., player IDs exist)

## Adding New Fixtures

To add new fixture files:
1. Create JSON file in `test/fixtures/`
2. Follow naming pattern: `test-{resource-name}.json`
3. Document in this README
4. Add import to test files that use it
5. Run `npm test` to verify

## Related Files

- Test utilities: `test/test-utils.js`
- Network profiles: `src/test-fixtures/network-profiles.js`
- E2E tests: `test/e2e/`
- Main test config: `playwright.config.js`
