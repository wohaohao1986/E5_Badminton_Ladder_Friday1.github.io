/**
 * Ladder E2E Tests - Happy Path Workflow
 * 
 * Complete workflow test for the Friday Badminton Ladder:
 * 1. Add Players (Scenario 1)
 * 2. Create Groups (Scenario 2)
 * 3. Generate Matches (Scenario 3)
 * 4. Record Scores (Scenario 4)
 * 5. Finish Round (Scenario 5)
 * 
 * Tests the happy path on desktop viewport
 * All steps must complete successfully for round to be finished
 */

const { test, expect } = require('@playwright/test');
const RankingPage = require('./pages/RankingPage');
const GroupsPage = require('./pages/GroupsPage');
const MatchesPage = require('./pages/MatchesPage');
const { TEST_PLAYERS, TEST_SCORES, getUniquePlayerName } = require('./fixtures/testData');

const BASE_URL = 'http://localhost:3000';

// Viewport configurations for parameterized testing
const VIEWPORTS = [
  { name: 'Desktop', width: 1920, height: 1080 },
  { name: 'Mobile', width: 480, height: 800 },
  { name: 'Tablet', width: 768, height: 1024 },
];

test.describe('Badminton Ladder - Happy Path Workflow', () => {
  let rankingPage;
  let groupsPage;
  let matchesPage;

  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'Desktop Chrome', 'Desktop ladder workflow runs only on Desktop Chrome project');
  });

  // Run happy path test on all viewports
  for (const viewport of VIEWPORTS) {
    test(`${viewport.name}: Complete workflow: Add Players → Create Groups → Generate Matches → Record Scores → Finish Round`, async ({ page }) => {
      // Initialize page objects
      rankingPage = new RankingPage(page);
      groupsPage = new GroupsPage(page);
      matchesPage = new MatchesPage(page);

      // Set viewport
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      console.log(`\n🖥️  ${viewport.name} Viewport (${viewport.width}×${viewport.height})`);
      
      // Run the shared happy path workflow
      await runHappyPathWorkflow(rankingPage, groupsPage, matchesPage, page, viewport.name);
    });
  }
});

// ============================================================================
// SHARED HAPPY PATH WORKFLOW IMPLEMENTATION
// ============================================================================
async function runHappyPathWorkflow(rankingPage, groupsPage, matchesPage, page, viewportName) {
    // =========================================================================
    // SCENARIO 1: ADD PLAYERS
    // =========================================================================
    console.log('📝 SCENARIO 1: Adding Players...');

    await rankingPage.goto();
    
    // Add 4 test players
    const player1Name = getUniquePlayerName('Player-A');
    const player2Name = getUniquePlayerName('Player-B');
    const player3Name = getUniquePlayerName('Player-C');
    const player4Name = getUniquePlayerName('Player-D');

    // Add Player 1 (huitailang)
    console.log(`  Adding: ${player1Name} (huitailang)`);
    await rankingPage.addPlayer(player1Name, 'huitailang');
    expect(await rankingPage.playerExists(player1Name)).toBeTruthy();

    // Add Player 2 (huitailang)
    console.log(`  Adding: ${player2Name} (huitailang)`);
    await rankingPage.addPlayer(player2Name, 'huitailang');
    expect(await rankingPage.playerExists(player2Name)).toBeTruthy();

    // Add Player 3 (xiyangyang)
    console.log(`  Adding: ${player3Name} (xiyangyang)`);
    await rankingPage.addPlayer(player3Name, 'xiyangyang');
    expect(await rankingPage.playerExists(player3Name)).toBeTruthy();

    // Add Player 4 (xiyangyang)
    console.log(`  Adding: ${player4Name} (xiyangyang)`);
    await rankingPage.addPlayer(player4Name, 'xiyangyang');
    expect(await rankingPage.playerExists(player4Name)).toBeTruthy();

    // Verify player count
    const playerCount = await rankingPage.getPlayerCount();
    console.log(`  ✓ Players added: ${playerCount} total in table`);
    expect(playerCount).toBeGreaterThanOrEqual(4);

    // Verify data persistence
    console.log('  Verifying data persistence...');
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
    expect(await rankingPage.playerExists(player1Name)).toBeTruthy();
    console.log('  ✓ Players persisted after page reload');

    // =========================================================================
    // SCENARIO 2: CREATE GROUPS
    // =========================================================================
    console.log('\n📋 SCENARIO 2: Creating Groups...');

    // Navigate to Groups page
    await groupsPage.goto();
    console.log('  Groups page loaded');

    // Verify players are available
    const availablePlayers = await groupsPage.getAvailablePlayers();
    console.log(`  ✓ ${availablePlayers} players available for grouping`);
    expect(availablePlayers).toBeGreaterThanOrEqual(4);

    // Create groups
    console.log('  Creating groups...');
    await groupsPage.createGroups();
    
    // Verify groups were created
    const groupCount = await groupsPage.getGroupCount();
    console.log(`  ✓ Groups created: ${groupCount} groups`);
    expect(groupCount).toBeGreaterThan(0);

    // Verify group distribution
    const totalInGroups = await groupsPage.getTotalPlayersInGroups();
    console.log(`  ✓ Players in groups: ${totalInGroups}`);
    expect(totalInGroups).toBeGreaterThanOrEqual(4);

    // Check each group has 4-5 players
    for (let i = 0; i < groupCount; i++) {
      const groupPlayers = await groupsPage.getGroupPlayers(i);
      console.log(`    Group ${i + 1}: ${groupPlayers} players`);
      expect(groupPlayers.length).toBeGreaterThanOrEqual(4);
      expect(groupPlayers.length).toBeLessThanOrEqual(5);
    }

    // Data persistence
    console.log('  Verifying groups persist...');
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
    await groupsPage.goto();
    const groupCountAfterReload = await groupsPage.getGroupCount();
    expect(groupCountAfterReload).toBeGreaterThan(0);
    console.log('  ✓ Groups persisted after page reload');

    // =========================================================================
    // SCENARIO 3: GENERATE MATCHES
    // =========================================================================
    console.log('\n🎮 SCENARIO 3: Generating Matches...');

    // Navigate to Matches page
    await matchesPage.goto();
    console.log('  Matches page loaded');

    // Generate matches
    console.log('  Generating matches...');
    await matchesPage.generateMatches();

    // Verify matches were created
    const matchCount = await matchesPage.getMatchCount();
    console.log(`  ✓ Matches generated: ${matchCount} total`);
    expect(matchCount).toBeGreaterThan(0);

    // Verify matches are displayed
    const matchesVisible = await matchesPage.matchesAreDisplayed();
    expect(matchesVisible).toBeTruthy();
    console.log('  ✓ Matches table displayed');

    // Log match details
    for (let i = 0; i < Math.min(3, matchCount); i++) {
      const details = await matchesPage.getMatchDetails(i);
      console.log(`    Match ${i + 1}: ${details.team1} vs ${details.team2}`);
    }

    // Data persistence
    console.log('  Verifying matches persist...');
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
    await matchesPage.goto();
    const matchCountAfterReload = await matchesPage.getMatchCount();
    expect(matchCountAfterReload).toBeGreaterThan(0);
    console.log('  ✓ Matches persisted after page reload');

    // =========================================================================
    // SCENARIO 4: RECORD MATCH SCORES
    // =========================================================================
    console.log('\n📊 SCENARIO 4: Recording Match Scores...');

    // Record scores for all matches
    const matchesToScore = Math.min(matchCount, 6);
    console.log(`  Recording scores for ${matchesToScore} of ${matchCount} matches...`);
    
    const scorePatterns = [
      TEST_SCORES.team1Wins,    // Team 1 wins 21-15
      TEST_SCORES.team2Wins,    // Team 2 wins 15-21
      TEST_SCORES.closeGame,    // Close game 21-19
    ];

    for (let i = 0; i < matchesToScore; i++) {
      const scorePattern = scorePatterns[i % scorePatterns.length];
      console.log(`    Match ${i + 1}: ${scorePattern.score1} - ${scorePattern.score2}`);
      
      await matchesPage.recordMatchScore(i, scorePattern.score1, scorePattern.score2);
    }

    const completedCount = await matchesPage.getCompletedMatchCount();
    expect(completedCount).toBeGreaterThanOrEqual(matchesToScore);
    console.log(`  ✓ Scored matches recorded: ${completedCount}`);

    // Data persistence
    console.log('  Verifying scores persist...');
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
    await matchesPage.goto();
    const completedAfterReload = await matchesPage.getCompletedMatchCount();
    expect(completedAfterReload).toBeGreaterThanOrEqual(completedCount);
    console.log('  ✓ Scores persisted after page reload');

    // =========================================================================
    // SCENARIO 5: FINISH ROUND
    // =========================================================================
    console.log('\n🏁 SCENARIO 5: Finishing Round...');

    await matchesPage.autoFillScoresForCurrentRound();
    expect(await matchesPage.allMatchesScored()).toBeTruthy();

    // Get current round before finishing
    const currentRound = await matchesPage.getCurrentRound();
    console.log(`  Current round: ${currentRound}`);
    expect(currentRound).toBeGreaterThan(0);

    // Finish the round
    console.log('  Finishing round...');
    await matchesPage.finishRound();
    
    // Verify round advanced
    await page.waitForTimeout(1000); // Wait for data to settle
    const nextRound = await matchesPage.getCurrentRound();
    console.log(`  ✓ Round finished, new round: ${nextRound}`);
    expect(nextRound).toBe(currentRound + 1);

    // Verify no matches are shown (should be in new round with no matches yet)
    await page.reload();
    await page.waitForLoadState('domcontentloaded');
    const newRoundMatches = await matchesPage.getMatchCount();
    console.log(`  ✓ Matches in new round: ${newRoundMatches}`);
    // Note: May be 0 or may auto-generate depending on app logic

    // =========================================================================
    // SUMMARY
    // =========================================================================
    console.log(`\n✅ ${viewportName} COMPLETE WORKFLOW TEST PASSED`);
    console.log(`  Added: 4 players`);
    console.log(`  Created: ${groupCount} groups`);
    console.log(`  Generated: ${matchCount} matches`);
    console.log(`  Recorded: ${matchCount} scores`);
    console.log(`  Finished: Round ${currentRound} → Round ${nextRound}`);
}

test.describe('Desktop Scenario Tests', () => {
  let rankingPage;
  let groupsPage;
  let matchesPage;

  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Desktop Chrome', 'Desktop scenario tests run only on Desktop Chrome project');
    rankingPage = new RankingPage(page);
    groupsPage = new GroupsPage(page);
    matchesPage = new MatchesPage(page);
    await page.setViewportSize({ width: 1920, height: 1080 });
  });

  // =========================================================================
  // FOCUSED SCENARIO TESTS (DESKTOP ONLY - SOURCE OF TRUTH)
  // =========================================================================

  test('Scenario 1: Add Player - Single Player Flow', async ({ page }) => {
    console.log('Testing Scenario 1: Add Player');
    await rankingPage.goto();

    const playerName = getUniquePlayerName('Solo-Player');
    
    // Add player
    await rankingPage.addPlayer(playerName, 'huitailang');
    expect(await rankingPage.playerExists(playerName)).toBeTruthy();

    // Verify persistence
    await page.reload();
    await page.waitForLoadState('domcontentloaded');
    expect(await rankingPage.playerExists(playerName)).toBeTruthy();
    
    console.log(`✓ Player '${playerName}' added and persisted`);
  });

  test('Scenario 2: Create Groups - Group Distribution', async ({ page }) => {
    console.log('Testing Scenario 2: Create Groups');
    
    // First add some players
    await rankingPage.goto();
    for (let i = 0; i < 6; i++) {
      const name = getUniquePlayerName(`GroupTest-${i}`);
      const category = i % 2 === 0 ? 'huitailang' : 'xiyangyang';
      await rankingPage.addPlayer(name, category);
    }

    // Now test groups
    await groupsPage.goto();
    await groupsPage.createGroups();

    const groupCount = await groupsPage.getGroupCount();
    expect(groupCount).toBeGreaterThan(0);

    // Verify each group has 4-5 players
    for (let i = 0; i < groupCount; i++) {
      const players = await groupsPage.getGroupPlayers(i);
      expect(players.length).toBeGreaterThanOrEqual(4);
      expect(players.length).toBeLessThanOrEqual(5);
    }

    console.log(`✓ ${groupCount} groups created with correct distribution`);
  });

  test('Scenario 3: Generate Matches - Match Creation', async ({ page }) => {
    console.log('Testing Scenario 3: Generate Matches');
    
    // Setup: Add players and create groups
    await rankingPage.goto();
    for (let i = 0; i < 4; i++) {
      const name = getUniquePlayerName(`MatchTest-${i}`);
      const category = i < 2 ? 'huitailang' : 'xiyangyang';
      await rankingPage.addPlayer(name, category);
    }

    await groupsPage.goto();
    await groupsPage.createGroups();

    // Generate matches
    await matchesPage.goto();
    await matchesPage.generateMatches();

    const matchCount = await matchesPage.getMatchCount();
    expect(matchCount).toBeGreaterThan(0);

    // Verify match display
    expect(await matchesPage.matchesAreDisplayed()).toBeTruthy();

    console.log(`✓ ${matchCount} matches generated and displayed`);
  });

  test('Scenario 4: Record Scores - Score Entry', async ({ page }) => {
    console.log('Testing Scenario 4: Record Scores');
    
    // Setup: Add players, create groups, generate matches
    await rankingPage.goto();
    for (let i = 0; i < 4; i++) {
      const name = getUniquePlayerName(`ScoreTest-${i}`);
      const category = i < 2 ? 'huitailang' : 'xiyangyang';
      await rankingPage.addPlayer(name, category);
    }

    await groupsPage.goto();
    await groupsPage.createGroups();

    await matchesPage.goto();
    await matchesPage.generateMatches();

    // Record scores (sample a bounded subset to keep runtime stable)
    const matchCount = await matchesPage.getMatchCount();
    const matchesToScore = Math.min(matchCount, 6);
    for (let i = 0; i < matchesToScore; i++) {
      await matchesPage.recordMatchScore(i, 21, 15);
    }

    const completedCount = await matchesPage.getCompletedMatchCount();
    expect(completedCount).toBeGreaterThanOrEqual(matchesToScore);

    console.log(`✓ Scores recorded for ${completedCount} matches`);
  });

  test('Scenario 5: Finish Round - Round Completion', async ({ page }) => {
    console.log('Testing Scenario 5: Finish Round');
    
    // Setup: Complete workflow up to finishing round
    await rankingPage.goto();
    for (let i = 0; i < 4; i++) {
      const name = getUniquePlayerName(`RoundTest-${i}`);
      const category = i < 2 ? 'huitailang' : 'xiyangyang';
      await rankingPage.addPlayer(name, category);
    }

    await groupsPage.goto();
    await groupsPage.createGroups();

    await matchesPage.goto();
    await matchesPage.generateMatches();

    await matchesPage.autoFillScoresForCurrentRound();
    expect(await matchesPage.allMatchesScored()).toBeTruthy();

    // Get current round and finish
    const currentRound = await matchesPage.getCurrentRound();
    await matchesPage.finishRound();
    
    await page.waitForTimeout(500);
    const nextRound = await matchesPage.getCurrentRound();

    expect(nextRound).toBe(currentRound + 1);

    console.log(`✓ Round ${currentRound} finished, advanced to Round ${nextRound}`);
  });
});

// =========================================================================
// MULTI-VIEWPORT PREPARATION TESTS
// =========================================================================

test.describe('Desktop Viewport Verification', () => {
  test('Desktop viewport loads all pages correctly', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Desktop Chrome', 'Desktop viewport verification runs only on Desktop Chrome project');
    // Desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });

    // Test Friday page
    await page.goto(`${BASE_URL}/friday.html`);
    await page.waitForLoadState('domcontentloaded');
    expect(page.url()).toContain('friday');

    // Test Opens page
    await page.goto(`${BASE_URL}/opens.html`);
    await page.waitForLoadState('domcontentloaded');
    expect(page.url()).toContain('opens');

    console.log('✓ All pages load correctly on desktop viewport');
  });
});
