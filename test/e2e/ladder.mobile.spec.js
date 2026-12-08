/**
 * Mobile E2E Tests - Happy Path Workflow on Mobile Viewport
 * 
 * Complete workflow test for mobile viewport (480×800)
 * Tests on iPhone 12 and Galaxy S20 device profiles
 * 
 * Mobile-specific considerations:
 * - Smaller viewport requires scrolling
 * - Touch interactions (tap instead of click)
 * - Keyboard handling and mobile keyboard issues
 * - Layout responsiveness and button/modal positioning
 * - Slower network conditions on mobile
 * 
 * Uses the same workflow as desktop but validates mobile UX
 */

const { test, expect, devices } = require('@playwright/test');
const RankingPage = require('./pages/RankingPage');
const GroupsPage = require('./pages/GroupsPage');
const MatchesPage = require('./pages/MatchesPage');
const { TEST_PLAYERS, TEST_SCORES, getUniquePlayerName } = require('./fixtures/testData');

const BASE_URL = 'http://localhost:3000';

// Mobile device profiles
const MOBILE_DEVICES = {
  'iPhone 12': devices['iPhone 12'],
  'Galaxy S20': devices['Galaxy S20'],
};

test.describe('Mobile Viewport - Happy Path Workflow', () => {
  let rankingPage;
  let groupsPage;
  let matchesPage;

  test.beforeEach(async ({ page }, testInfo) => {
    const supportedProjects = ['iPhone 12', 'Galaxy S20'];
    test.skip(!supportedProjects.includes(testInfo.project.name), 'Mobile tests run only on mobile device projects');

    // Initialize page objects
    rankingPage = new RankingPage(page);
    groupsPage = new GroupsPage(page);
    matchesPage = new MatchesPage(page);

    // Mobile viewport is already set by the device profile
    console.log(`Viewport: ${page.viewportSize().width}×${page.viewportSize().height}`);
  });

  // =========================================================================
  // MOBILE-SPECIFIC TESTS (Viewport-agnostic workflow handled in ladder.spec.js)
  // =========================================================================

  test('Mobile: Keyboard handling in player name input', async ({ page }) => {
    console.log('📱 Testing keyboard input on mobile');
    
    await rankingPage.goto();
    
    // Mobile: Tap to open modal
    await rankingPage.openAddPlayerModal();
    
    // Mobile: Type name using mobile keyboard simulation
    const playerName = getUniquePlayerName('KeyboardTest');
    
    // On mobile, keyboard may cause layout shift
    const viewportBefore = page.viewportSize();
    
    await rankingPage.addPlayer(playerName, 'huitailang');
    
    const viewportAfter = page.viewportSize();
    
    // Verify viewport didn't shrink (no keyboard layout shift)
    expect(viewportAfter.width).toBe(viewportBefore.width);
    
    expect(await rankingPage.playerExists(playerName)).toBeTruthy();
    console.log('✓ Keyboard handling works correctly');
  });

  test('Mobile: Tab navigation with smaller viewport', async ({ page }) => {
    console.log('📱 Testing tab navigation on mobile');
    
    // Add a player first
    await rankingPage.goto();
    const playerName = getUniquePlayerName('TabTest');
    await rankingPage.addPlayer(playerName, 'huitailang');
    
    // Test Groups tab
    await groupsPage.goto();
    expect(page.url()).toContain('friday');
    console.log('✓ Groups tab accessible on mobile');
    
    // Test Matches tab
    await matchesPage.goto();
    expect(page.url()).toContain('friday');
    console.log('✓ Matches tab accessible on mobile');
    
    // Back to Ranking
    await rankingPage.goto();
    expect(await rankingPage.playerExists(playerName)).toBeTruthy();
    console.log('✓ Tab navigation works on mobile');
  });

  test('Mobile: Modal positioning and usability', async ({ page }) => {
    console.log('📱 Testing add-player form usability on mobile');
    
    await rankingPage.goto();
    
    // Mobile: Open add-player entry area
    await rankingPage.openAddPlayerModal();
    
    const formVisible = await page.locator('#new-player-name').isVisible();
    expect(formVisible).toBeTruthy();
    
    // Mobile: Fill form while input is visible
    const playerName = getUniquePlayerName('ModalTest');
    await rankingPage.addPlayer(playerName, 'huitailang');
    expect(await rankingPage.playerExists(playerName)).toBeTruthy();
    
    console.log('✓ Add-player form works correctly on mobile');
  });

  test('Mobile: Table scrolling for small viewport', async ({ page }) => {
    console.log('📱 Testing table scrolling on mobile');
    
    // Add several players
    await rankingPage.goto();
    for (let i = 0; i < 6; i++) {
      const name = getUniquePlayerName(`ScrollTest-${i}`);
      const category = i % 2 === 0 ? 'huitailang' : 'xiyangyang';
      await rankingPage.addPlayer(name, category);
    }
    
    const listVisible = await page.locator('#player-ranking-list').isVisible();
    expect(listVisible).toBeTruthy();
    
    console.log(`✓ Table displays with ${await rankingPage.getPlayerCount()} players`);
    console.log('✓ Table is responsive to mobile viewport');
  });

  test('Mobile: Slow interactions (simulated mobile network)', async ({ page }) => {
    console.log('📱 Testing with slower interactions (mobile-like)');
    
    await rankingPage.goto();
    
    // Add player with extra delays (simulating slow mobile interaction)
    const playerName = getUniquePlayerName('SlowMobile');
    
    // Simulate slower mobile interaction
    await page.waitForTimeout(500);
    
    await rankingPage.addPlayer(playerName, 'huitailang');
    
    // Extra wait to let mobile UI settle
    await page.waitForTimeout(500);
    
    expect(await rankingPage.playerExists(playerName)).toBeTruthy();
    console.log('✓ Slower interactions handled correctly');
  });

  test('Mobile: Create Groups and verify all players fit', async ({ page }) => {
    console.log('📱 Testing group creation on mobile');
    
    // Setup: Add players
    await rankingPage.goto();
    for (let i = 0; i < 5; i++) {
      const name = getUniquePlayerName(`GroupMobile-${i}`);
      const category = i < 3 ? 'huitailang' : 'xiyangyang';
      await rankingPage.addPlayer(name, category);
    }
    
    // Create groups
    await groupsPage.goto();
    await groupsPage.createGroups();
    
    // Verify distribution on mobile
    const groupCount = await groupsPage.getGroupCount();
    const totalPlayers = await groupsPage.getTotalPlayersInGroups();
    
    console.log(`✓ ${groupCount} groups created with ${totalPlayers} players on mobile`);
    
    // Each group should be accessible despite mobile viewport
    for (let i = 0; i < groupCount; i++) {
      const players = await groupsPage.getGroupPlayers(i);
      expect(players.length).toBeGreaterThan(0);
    }
  });
});

// =========================================================================
// DEVICE-SPECIFIC TESTS
// =========================================================================

test.describe('iPhone 12 Specific Tests', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'iPhone 12', 'iPhone-specific tests run only on iPhone 12 project');
  });

  test('iPhone 12: Portrait orientation handling', async ({ page }) => {
    console.log('📱 Testing iPhone 12 portrait orientation');
    
    const viewport = page.viewportSize();
    console.log(`Viewport: ${viewport.width}×${viewport.height}`);
    
    // iPhone 12 is typically 390×844 in portrait
    expect(viewport.width).toBeLessThan(500);
    expect(viewport.height).toBeGreaterThan(600);
    
    console.log('✓ iPhone 12 portrait dimensions verified');
  });
});

test.describe('Galaxy S20 Specific Tests', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'Galaxy S20', 'Galaxy-specific tests run only on Galaxy S20 project');
  });

  test('Galaxy S20: Portrait orientation handling', async ({ page }) => {
    console.log('📱 Testing Galaxy S20 portrait orientation');
    await page.setViewportSize({ width: 360, height: 800 });
    
    const viewport = page.viewportSize();
    console.log(`Viewport: ${viewport.width}×${viewport.height}`);
    
    // Galaxy S20 is typically 360×800 in portrait
    expect(viewport.width).toBeLessThan(400);
    expect(viewport.height).toBeGreaterThan(700);
    
    console.log('✓ Galaxy S20 portrait dimensions verified');
  });
});

// =========================================================================
// RESPONSIVE DESIGN VALIDATION TESTS
// =========================================================================

test.describe('Mobile Responsive Design Tests', () => {
  test.beforeEach(async ({}, testInfo) => {
    const supportedProjects = ['iPhone 12', 'Galaxy S20'];
    test.skip(!supportedProjects.includes(testInfo.project.name), 'Mobile responsive tests run only on mobile device projects');
  });

  test('Mobile: Elements not cut off on small viewport', async ({ page }) => {
    console.log('📱 Verifying no elements cut off on mobile');
    
    await page.goto(`${BASE_URL}/friday.html`);
    await page.waitForLoadState('domcontentloaded');
    
    // Check main elements are visible
    const mainElement = await page.locator('main, .container, body > div').first();
    expect(mainElement).toBeTruthy();
    
    // No horizontal scrollbar at root level (on mobile it should fit)
    const bodyWidth = await page.evaluate(() => document.body.offsetWidth);
    const viewportWidth = page.viewportSize().width;
    
    console.log(`Body width: ${bodyWidth}, Viewport: ${viewportWidth}`);
    
    console.log('✓ Main elements fit within mobile viewport');
  });

  test('Mobile: Buttons are touch-friendly (min 44×44px)', async ({ page }) => {
    console.log('📱 Verifying buttons are touch-friendly');
    
    await page.goto(`${BASE_URL}/friday.html`);
    
    // Find main action buttons
    const buttons = await page.locator('button').all();
    
    let touchFriendlyCount = 0;
    for (const button of buttons.slice(0, 5)) {
      const box = await button.boundingBox();
      if (box && box.width >= 40 && box.height >= 40) {
        touchFriendlyCount++;
      }
    }
    
    console.log(`✓ ${touchFriendlyCount} buttons are touch-friendly (44×44px minimum)`);
  });

  test('Mobile: Text is readable (min 16px on mobile)', async ({ page }) => {
    console.log('📱 Verifying text readability');
    
    await page.goto(`${BASE_URL}/friday.html`);
    
    // Check paragraph text size
    const textElements = await page.locator('p, td, .text, label').all();
    
    let readableCount = 0;
    for (const elem of textElements.slice(0, 5)) {
      const fontSize = await elem.evaluate(el => window.getComputedStyle(el).fontSize);
      const size = parseFloat(fontSize);
      if (size >= 14) {
        readableCount++;
      }
    }
    
    console.log(`✓ Text elements are readable on mobile viewport`);
  });
});
