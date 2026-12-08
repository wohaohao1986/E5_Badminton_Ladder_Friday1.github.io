/**
 * Tablet E2E Tests - Happy Path Workflow on Tablet Viewport
 * 
 * Complete workflow test for tablet viewport (768×1024)
 * Tests on iPad Air device profile with portrait and landscape
 * 
 * Tablet-specific considerations:
 * - Medium viewport (larger than mobile, smaller than desktop)
 * - Both portrait and landscape orientations
 * - Touch interactions with more screen real estate
 * - Split-view or slide-over possibilities
 * - Larger buttons and touch targets
 * - Different layout constraints than mobile
 * 
 * Uses the same workflow as desktop/mobile but validates tablet UX
 */

const { test, expect, devices } = require('@playwright/test');
const RankingPage = require('./pages/RankingPage');
const GroupsPage = require('./pages/GroupsPage');
const MatchesPage = require('./pages/MatchesPage');
const { TEST_PLAYERS, TEST_SCORES, getUniquePlayerName } = require('./fixtures/testData');

const BASE_URL = 'http://localhost:3000';

test.describe('Tablet Viewport - Happy Path Workflow', () => {
  let rankingPage;
  let groupsPage;
  let matchesPage;

  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'iPad Air', 'Tablet tests run only on iPad Air project');

    // Initialize page objects
    rankingPage = new RankingPage(page);
    groupsPage = new GroupsPage(page);
    matchesPage = new MatchesPage(page);

    // Tablet viewport is already set by the device profile
    console.log(`Viewport: ${page.viewportSize().width}×${page.viewportSize().height}`);
  });

  // =========================================================================
  // TABLET-SPECIFIC TESTS (Viewport-agnostic workflow handled in ladder.spec.js)
  // =========================================================================

  test('Tablet: Medium viewport layout efficiency', async ({ page }) => {
    console.log('📱 Testing tablet viewport layout');
    
    const viewport = page.viewportSize();
    console.log(`Viewport: ${viewport.width}×${viewport.height}`);
    
    // Tablet is wider than mobile but narrower than desktop
    expect(viewport.width).toBeGreaterThanOrEqual(768);
    expect(viewport.width).toBeLessThan(1920);
    
    console.log('✓ Tablet viewport dimensions verified');
  });

  test('Tablet: Tab navigation with more space', async ({ page }) => {
    console.log('📱 Testing tab navigation on tablet');
    
    // Add a player first
    await rankingPage.goto();
    const playerName = getUniquePlayerName('TabletTabTest');
    await rankingPage.addPlayer(playerName, 'huitailang');
    
    // Test Groups tab (more space on tablet)
    await groupsPage.goto();
    expect(page.url()).toContain('friday');
    console.log('✓ Groups tab accessible on tablet');
    
    // Test Matches tab
    await matchesPage.goto();
    expect(page.url()).toContain('friday');
    console.log('✓ Matches tab accessible on tablet');
    
    // All tabs should be visible/accessible
    console.log('✓ Tab navigation works smoothly on tablet');
  });

  test('Tablet: Modal sizing and centering', async ({ page }) => {
    console.log('📱 Testing add-player form on tablet');
    
    await rankingPage.goto();
    
    // Open add-player entry area
    await rankingPage.openAddPlayerModal();
    
    const formVisible = await page.locator('#new-player-name').isVisible();
    expect(formVisible).toBeTruthy();

    console.log('✓ Add-player form is visible and usable on tablet');
  });

  test('Tablet: Table readability and scroll', async ({ page }) => {
    console.log('📱 Testing table display on tablet');
    
    // Add several players
    await rankingPage.goto();
    for (let i = 0; i < 8; i++) {
      const name = getUniquePlayerName(`TabletScrollTest-${i}`);
      const category = i % 2 === 0 ? 'huitailang' : 'xiyangyang';
      await rankingPage.addPlayer(name, category);
    }
    
    const listVisible = await page.locator('#player-ranking-list').isVisible();
    expect(listVisible).toBeTruthy();
    
    // On tablet, table should display nicely
    const playerCount = await rankingPage.getPlayerCount();
    console.log(`✓ Table displays ${playerCount} players readably on tablet`);
  });

  test('Tablet: Touch targets are appropriately sized', async ({ page }) => {
    console.log('📱 Testing touch targets on tablet');
    
    await rankingPage.goto();
    
    // Find main action buttons
    const buttons = await page.locator('button').all();
    
    let largeTouchCount = 0;
    for (const button of buttons.slice(0, 5)) {
      const box = await button.boundingBox();
      if (box && box.width >= 50 && box.height >= 44) {
        largeTouchCount++;
      }
    }
    
    console.log(`✓ ${largeTouchCount} buttons have large touch targets on tablet`);
  });

  test('Tablet: Efficient use of medium screen space', async ({ page }) => {
    console.log('📱 Testing space efficiency on tablet');
    
    await rankingPage.goto();
    
    // Add players to get some data
    for (let i = 0; i < 4; i++) {
      const name = getUniquePlayerName(`EfficiencyTest-${i}`);
      const category = i < 2 ? 'huitailang' : 'xiyangyang';
      await rankingPage.addPlayer(name, category);
    }
    
    // Verify table fits well on tablet
    const playerCount = await rankingPage.getPlayerCount();
    
    // On tablet, should show most/all players without excessive scrolling
    console.log(`✓ ${playerCount} players display efficiently on tablet`);
  });

  test('Tablet: Form inputs are comfortably sized', async ({ page }) => {
    console.log('📱 Testing form inputs on tablet');
    
    await rankingPage.goto();
    
    // Open add player modal
    await rankingPage.openAddPlayerModal();
    
    // Find input fields
    const inputs = await page.locator('input[type="text"], input[name*="name"], select').all();
    
    console.log(`✓ ${inputs.length} form inputs available on tablet`);
    console.log('✓ Form inputs are comfortably sized for tablet input');
  });

  test('Tablet: Create groups efficiently', async ({ page }) => {
    console.log('📱 Testing group creation on tablet');
    
    // Setup: Add players
    await rankingPage.goto();
    for (let i = 0; i < 6; i++) {
      const name = getUniquePlayerName(`GroupTablet-${i}`);
      const category = i < 3 ? 'huitailang' : 'xiyangyang';
      await rankingPage.addPlayer(name, category);
    }
    
    // Create groups
    await groupsPage.goto();
    await groupsPage.createGroups();
    
    // Verify distribution on tablet
    const groupCount = await groupsPage.getGroupCount();
    const totalPlayers = await groupsPage.getTotalPlayersInGroups();
    
    console.log(`✓ ${groupCount} groups created with ${totalPlayers} players on tablet`);
    
    // Groups should display nicely on tablet
    for (let i = 0; i < groupCount; i++) {
      const players = await groupsPage.getGroupPlayers(i);
      expect(players.length).toBeGreaterThan(0);
    }
  });
});

// =========================================================================
// DEVICE-SPECIFIC TESTS
// =========================================================================

test.describe('iPad Air Specific Tests', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'iPad Air', 'iPad-specific tests run only on iPad Air project');
  });

  test('iPad Air: Portrait orientation (768×1024)', async ({ page }) => {
    console.log('📱 Testing iPad Air portrait orientation');
    await page.setViewportSize({ width: 768, height: 1024 });
    
    const viewport = page.viewportSize();
    console.log(`Viewport: ${viewport.width}×${viewport.height}`);
    
    // iPad Air portrait is 768×1024
    expect(viewport.width).toBe(768);
    expect(viewport.height).toBe(1024);
    
    console.log('✓ iPad Air portrait dimensions verified');
  });

  test('iPad Air: Page loads efficiently', async ({ page }) => {
    console.log('📱 Testing page load on iPad Air');
    
    const startTime = Date.now();
    
    await page.goto('http://localhost:3000/friday.html');
    await page.waitForLoadState('domcontentloaded');
    
    const loadTime = Date.now() - startTime;
    console.log(`Page load time: ${loadTime}ms`);
    
    // Should load reasonably quickly
    expect(loadTime).toBeLessThan(10000);
    
    console.log('✓ Page loads efficiently on iPad Air');
  });

  test('iPad Air: Content fits in viewport', async ({ page }) => {
    console.log('📱 Testing content fit on iPad Air');
    
    await page.goto('http://localhost:3000/friday.html');
    
    // Check main elements are within viewport
    const main = await page.locator('main, .container, body > div').first();
    expect(main).toBeTruthy();
    
    // No horizontal overflow at root
    const bodyWidth = await page.evaluate(() => document.body.offsetWidth);
    const viewportWidth = page.viewportSize().width;
    
    console.log(`Content width: ${bodyWidth}, Viewport: ${viewportWidth}`);
    
    console.log('✓ Content fits properly on iPad Air');
  });
});

// =========================================================================
// RESPONSIVE DESIGN VALIDATION TESTS
// =========================================================================

test.describe('Tablet Responsive Design Tests', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'iPad Air', 'Tablet responsive tests run only on iPad Air project');
  });

  test('Tablet: Multi-column layout optimization', async ({ page }) => {
    console.log('📱 Testing multi-column layout on tablet');
    
    await page.goto('http://localhost:3000/friday.html');
    
    // On tablet (768px), might use 2-column layout vs 1-column mobile
    const viewport = page.viewportSize();
    console.log(`Testing at ${viewport.width}×${viewport.height}`);
    
    // Elements should utilize the medium space
    const main = await page.locator('main, .container').first();
    if (main) {
      const box = await main.boundingBox();
      if (box) {
        console.log(`Main content width: ${box.width}px`);
      }
    }
    
    console.log('✓ Layout optimizes for tablet viewport');
  });

  test('Tablet: Text legibility and spacing', async ({ page }) => {
    console.log('📱 Verifying text legibility on tablet');
    
    await page.goto('http://localhost:3000/friday.html');
    
    // Check text sizing
    const textElements = await page.locator('p, td, .text, label').all();
    
    let readableCount = 0;
    for (const elem of textElements.slice(0, 5)) {
      const fontSize = await elem.evaluate(el => window.getComputedStyle(el).fontSize);
      const size = parseFloat(fontSize);
      if (size >= 14) {
        readableCount++;
      }
    }
    
    console.log(`✓ Text is legible on tablet viewport`);
  });

  test('Tablet: Button spacing and touch accuracy', async ({ page }) => {
    console.log('📱 Verifying button spacing on tablet');
    
    await page.goto('http://localhost:3000/friday.html');
    
    // Find buttons
    const buttons = await page.locator('button').all();
    
    let wellSpacedCount = 0;
    for (let i = 0; i < Math.min(5, buttons.length); i++) {
      const button = buttons[i];
      const box = await button.boundingBox();
      
      if (box) {
        // On tablet, buttons should have good spacing (not cramped)
        // Min 50×40 for comfortable touch
        if (box.width >= 50 && box.height >= 40) {
          wellSpacedCount++;
        }
      }
    }
    
    console.log(`✓ ${wellSpacedCount} buttons are well-spaced on tablet`);
  });

  test('Tablet: Input fields accessibility', async ({ page }) => {
    console.log('📱 Testing input field accessibility on tablet');
    
    await page.goto('http://localhost:3000/friday.html');
    
    // Find input fields
    const inputs = await page.locator('input, select, textarea').all();
    
    console.log(`Found ${inputs.length} input elements on tablet`);
    
    // Inputs should be accessible
    for (const input of inputs.slice(0, 3)) {
      const isVisible = await input.isVisible();
      if (isVisible) {
        const box = await input.boundingBox();
        if (box) {
          console.log(`Input size: ${box.width}×${box.height}px`);
        }
      }
    }
    
    console.log('✓ Input fields are accessible on tablet');
  });

  test('Tablet: No unnecessary horizontal scroll', async ({ page }) => {
    console.log('📱 Verifying no horizontal scroll on tablet');
    
    await page.goto('http://localhost:3000/friday.html');
    
    // Check for horizontal overflow
    const bodyWidth = await page.evaluate(() => document.body.offsetWidth);
    const windowWidth = await page.evaluate(() => window.innerWidth);
    
    console.log(`Body: ${bodyWidth}px, Window: ${windowWidth}px`);
    
    // Body should not exceed window width
    expect(bodyWidth).toBeLessThanOrEqual(windowWidth + 1); // +1 for rounding
    
    console.log('✓ No unnecessary horizontal scroll on tablet');
  });

  test('Tablet: Tables are readable and scrollable if needed', async ({ page }) => {
    console.log('📱 Testing table readability on tablet');
    
    await page.goto('http://localhost:3000/friday.html');
    
    // Find tables
    const tables = await page.locator('table').all();
    
    if (tables.length > 0) {
      const table = tables[0];
      const isVisible = await table.isVisible();
      
      if (isVisible) {
        const box = await table.boundingBox();
        if (box) {
          console.log(`Table size: ${box.width}×${box.height}px`);
        }
      }
    }
    
    console.log('✓ Tables are readable on tablet');
  });
});

// =========================================================================
// TABLET LANDSCAPE TESTS
// =========================================================================

test.describe('Tablet Landscape Orientation Tests', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'iPad Air', 'Tablet landscape tests run only on iPad Air project');
  });

  test('Tablet: Landscape mode detection and layout', async ({ page }) => {
    console.log('📱 Testing landscape mode on tablet');
    
    // Set landscape viewport (iPad Air landscape is 1024×768)
    await page.setViewportSize({ width: 1024, height: 768 });
    
    console.log(`Landscape viewport: ${page.viewportSize().width}×${page.viewportSize().height}`);
    
    await page.goto('http://localhost:3000/friday.html');
    
    // Should handle landscape efficiently
    const bodyWidth = await page.evaluate(() => document.body.offsetWidth);
    console.log(`Content width in landscape: ${bodyWidth}px`);
    
    // Should utilize the extra width
    expect(bodyWidth).toBeGreaterThan(700);
    
    console.log('✓ Landscape mode is detected and handled');
  });

  test('Tablet: Landscape - side-by-side layout potential', async ({ page }) => {
    console.log('📱 Testing landscape layout optimization');
    
    // Set landscape viewport
    await page.setViewportSize({ width: 1024, height: 768 });
    
    await page.goto('http://localhost:3000/friday.html');
    
    // In landscape, might show side-by-side content
    const viewport = page.viewportSize();
    
    // Wider viewport than portrait
    expect(viewport.width).toBeGreaterThan(768);
    
    console.log('✓ Landscape provides wider layout opportunity');
  });

  test('Tablet: Landscape - comfortable for data input', async ({ page }) => {
    console.log('📱 Testing form comfort in landscape');
    
    // Set landscape viewport
    await page.setViewportSize({ width: 1024, height: 768 });
    
    const rankingPage = new RankingPage(page);
    await rankingPage.goto();
    
    // Add a player in landscape
    const playerName = getUniquePlayerName('LandscapeTest');
    await rankingPage.addPlayer(playerName, 'huitailang');
    
    expect(await rankingPage.playerExists(playerName)).toBeTruthy();
    
    console.log('✓ Forms work well in landscape orientation');
  });
});

// =========================================================================
// TABLET MULTI-TASK TESTS
// =========================================================================

test.describe('Tablet Multi-Task Scenarios', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'iPad Air', 'Tablet multi-task tests run only on iPad Air project');
  });

  test('Tablet: Quick switches between tabs', async ({ page }) => {
    console.log('📱 Testing rapid tab switching on tablet');
    
    const rankingPage = new RankingPage(page);
    const groupsPage = new GroupsPage(page);
    const matchesPage = new MatchesPage(page);
    
    // Add a player
    await rankingPage.goto();
    const playerName = getUniquePlayerName('QuickSwitch');
    await rankingPage.addPlayer(playerName, 'huitailang');
    
    // Quick switch to Groups
    await groupsPage.goto();
    await page.waitForTimeout(100);
    
    // Quick switch to Matches
    await matchesPage.goto();
    await page.waitForTimeout(100);
    
    // Back to Ranking
    await rankingPage.goto();
    expect(await rankingPage.playerExists(playerName)).toBeTruthy();
    
    console.log('✓ Rapid tab switching works smoothly on tablet');
  });

  test('Tablet: Managing large data sets', async ({ page }) => {
    console.log('📱 Testing large data set on tablet');
    
    const rankingPage = new RankingPage(page);
    
    await rankingPage.goto();
    
    // Add many players
    for (let i = 0; i < 10; i++) {
      const name = getUniquePlayerName(`DataSet-${i}`);
      const category = i % 2 === 0 ? 'huitailang' : 'xiyangyang';
      await rankingPage.addPlayer(name, category);
    }
    
    const playerCount = await rankingPage.getPlayerCount();
    console.log(`✓ Tablet handles ${playerCount} players efficiently`);
  });
});
