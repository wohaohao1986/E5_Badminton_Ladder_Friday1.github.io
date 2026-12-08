/**
 * Test Fixtures and Test Data
 * Common test data, players, and utilities for all E2E tests
 */

/**
 * Sample test players
 */
const TEST_PLAYERS = {
  player1: {
    name: 'Alice Chen',
    category: 'huitailang',
  },
  player2: {
    name: 'Bob Wang',
    category: 'huitailang',
  },
  player3: {
    name: 'Carol Li',
    category: 'xiyangyang',
  },
  player4: {
    name: 'David Zhang',
    category: 'huitailang',
  },
  player5: {
    name: 'Emma Liu',
    category: 'xiyangyang',
  },
  player6: {
    name: 'Frank Xu',
    category: 'huitailang',
  },
};

/**
 * Common test scores
 */
const TEST_SCORES = {
  team1Wins: { score1: 21, score2: 15 },
  team2Wins: { score1: 15, score2: 21 },
  closeGame: { score1: 21, score2: 19 },
  blowout: { score1: 21, score2: 5 },
};

/**
 * Viewport configurations for responsive testing
 */
const VIEWPORTS = {
  desktop: { width: 1920, height: 1080, name: 'Desktop' },
  tablet: { width: 768, height: 1024, name: 'Tablet' },
  mobile: { width: 480, height: 800, name: 'Mobile' },
};

/**
 * Network throttling configurations
 */
const NETWORK_PROFILES = {
  normal: {
    name: 'Normal',
    latency: 0,
    uploadThroughput: -1,
    downloadThroughput: -1,
  },
  slow3g: {
    name: '3G Slow',
    latency: 400,
    uploadThroughput: 50 * 1024 / 8, // 50 kbps
    downloadThroughput: 50 * 1024 / 8,
  },
};

/**
 * Helper function to get multiple test players
 * @param {number} count - Number of players needed
 * @returns {Array}
 */
function getTestPlayers(count = 4) {
  const keys = Object.keys(TEST_PLAYERS);
  return keys.slice(0, Math.min(count, keys.length)).map(key => TEST_PLAYERS[key]);
}

/**
 * Helper to generate unique player name
 * @param {string} baseName - Base name
 * @returns {string}
 */
function getUniquePlayerName(baseName = 'Test Player') {
  const timestamp = Date.now();
  return `${baseName}-${timestamp}`;
}

/**
 * Wait for a condition to be true
 * @param {Function} condition - Async condition function
 * @param {number} maxWaitMs - Maximum wait time
 * @param {number} checkIntervalMs - Interval between checks
 * @returns {Promise<boolean>}
 */
async function waitForCondition(condition, maxWaitMs = 5000, checkIntervalMs = 100) {
  const startTime = Date.now();
  
  while (Date.now() - startTime < maxWaitMs) {
    if (await condition()) {
      return true;
    }
    await new Promise(resolve => setTimeout(resolve, checkIntervalMs));
  }
  
  return false;
}

module.exports = {
  TEST_PLAYERS,
  TEST_SCORES,
  VIEWPORTS,
  NETWORK_PROFILES,
  getTestPlayers,
  getUniquePlayerName,
  waitForCondition,
};
