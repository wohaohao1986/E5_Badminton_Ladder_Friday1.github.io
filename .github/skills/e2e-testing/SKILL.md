---
name: e2e-testing
description: 'E2E testing patterns for Ladder/Opens with Playwright: strategy, POM, fixtures, mobile, throttling, debugging, and performance.'
---

# E2E Testing Skill — E5 Badminton Ladder

Use this guide when writing, debugging, or optimizing browser tests for Ladder and Opens flows.

---

## 1) Test Strategies Overview

### Happy path testing
- Verify complete user workflows (add players → group → match → score → finish round).
- Use this for release confidence and integration validation.

### Edge case testing
- Validate boundary and uncommon states:
  - insufficient players
  - re-enable/disable behavior
  - duplicate operations
- Use this for regression prevention.

### Mobile viewport testing
- Run core workflows on phone/tablet sizes and ensure controls remain usable.
- Use this for responsive and touch behavior validation.

### Network throttling testing
- Simulate slow network to expose timing/race bugs.
- Use this when async rendering or fetch latency can break UI assumptions.

### Negative input testing
- Send invalid payloads or UI inputs and assert explicit error handling.
- Use this for reliability and contract enforcement.

### Example
```javascript
test('Complete workflow on desktop', async ({ page }) => {
  // Arrange
  // Act
  // Assert
});
```

### Common pitfalls
- Only testing happy paths.
- Skipping viewport coverage.
- Not validating failure messages.

---

## 2) Page Object Model (POM) Pattern

### Why use POM
- Reduces selector duplication.
- Makes workflows readable and reusable.
- Simplifies updates when UI changes.

### Repo pattern
- Base object: [test/e2e/pages/BasePage.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/test/e2e/pages/BasePage.js)
- Feature objects:
  - [RankingPage.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/test/e2e/pages/RankingPage.js)
  - [GroupsPage.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/test/e2e/pages/GroupsPage.js)
  - [MatchesPage.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/test/e2e/pages/MatchesPage.js)

### Example
```javascript
class RankingPage extends BasePage {
  get playerNameInput() { return '#new-player-name'; }
  async addPlayer(name, category) {
    await this.fill(this.playerNameInput, name);
    await this.selectOption('#new-player-category', category);
    await this.click('button[onclick="addPlayer()"]');
  }
}
```

### Best practices
- Keep page objects action-focused.
- Keep assertions in test specs when possible.
- Add helper methods for repeated waits.

### Common pitfalls
- Embedding business logic in page objects.
- Mixing selectors and assertions everywhere in specs.

---

## 3) Mock Fixtures

### Goal
- Keep tests deterministic and fast.
- Avoid mutating real local JSON data during test runs.

### Pattern
- Prepare canonical test data fixtures.
- Mock responses per endpoint when needed.
- Keep fixture builders reusable and explicit.

### Repo references
- Fixture usage: [test/e2e/fixtures/testData.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/test/e2e/fixtures/testData.js)
- UI smoke mock flow: [test/ui-smoke.spec.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/test/ui-smoke.spec.js)

### Example
```javascript
await page.route('**/api/main', route => {
  route.fulfill({ json: mockMainData });
});
```

### Keep fixtures DRY
- Use builders/helpers for repeated player/match objects.
- Prefer one source of truth per scenario family.

### Common pitfalls
- Hardcoding inconsistent fixture shapes.
- Mixing fixture and live-server behavior in same test without clear intent.

---

## 4) Mobile Testing

### Device profiles
- Configure projects in [playwright.config.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/playwright.config.js):
  - iPhone 12
  - Galaxy S20
  - iPad Air

### Viewport strategy
- Run core workflow tests across desktop/mobile/tablet.
- Ensure nav tabs, forms, and modals remain reachable.

### Example
```javascript
for (const viewport of [
  { width: 1920, height: 1080 },
  { width: 480, height: 800 },
  { width: 768, height: 1024 }
]) {
  test(`workflow ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
  });
}
```

### Touch vs mouse
- Prefer role- and label-based interactions.
- Use scroll helpers before tapping off-screen controls.

### Common pitfalls
- Assuming desktop-only layouts.
- Clicking hidden/off-screen elements without `scrollIntoViewIfNeeded()`.

---

## 5) Network Throttling

### Why
- Detect race conditions and missing waits around async UI/data loading.

### Example (Playwright CDP, Chromium)
```javascript
const client = await context.newCDPSession(page);
await client.send('Network.enable');
await client.send('Network.emulateNetworkConditions', {
  offline: false,
  latency: 400,
  downloadThroughput: 200 * 1024 / 8,
  uploadThroughput: 100 * 1024 / 8
});
```

### What to assert
- Loading state appears when expected.
- Final state is stable after sync/re-render.
- No timeout or stale-element flake.

### Common pitfalls
- Over-throttling all tests (slow suite).
- Missing explicit waits tied to user-visible state.

---

## 6) Debugging Failing Tests

### Fast workflow
1. Re-run one failing test only.
2. Run headed mode.
3. Use pause/traces/screenshots.
4. Inspect server and browser errors together.

### Commands
```bash
npx playwright test test/e2e/ladder.spec.js -g "Complete workflow"
npx playwright test --headed
npx playwright test --debug
```

### In-test helpers
```javascript
await page.pause();
await page.screenshot({ path: 'test-results/debug.png' });
```

### Repo aids
- Failure screenshots/videos configured in [playwright.config.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/playwright.config.js).
- Base page error hooks in [BasePage.js](/e:/Repos/E5_Badminton_Ladder_Friday1.github.io/test/e2e/pages/BasePage.js).

### Common pitfalls
- Debugging full suite first instead of isolating one failing test.
- Ignoring timing assumptions after async UI changes.

---

## 7) Test Performance

### Measure
- Track per-spec duration from Playwright reporter output.
- Identify slow steps (page reloads, unnecessary waits, redundant setup).

### Optimize
- Reuse page objects and helper methods.
- Replace static `waitForTimeout` with state-based waits.
- Keep fixture generation lightweight and deterministic.

### Parallelization
- Let Playwright run independent specs in parallel projects/workers when stable.
- Keep state-isolated tests to avoid cross-test interference.

### Example
```javascript
await expect(page.locator('#player-ranking-list')).toContainText('Alice');
// Prefer this over fixed sleep
```

### Best practices
- One intent per test.
- Keep tests independent and idempotent.
- Fail with actionable assertions.

### Common pitfalls
- Global mutable test data shared across tests.
- Excessive reloads and hard-coded sleeps.

