/**
 * app-shared.js
 * Shared utilities and global state used across all app modules
 * 
 * This module contains:
 * - Global data store (populated by syncDataFromServer)
 * - Global constants and state
 * - Utility functions used by multiple feature modules
 * 
 * Dependencies: None (this loads first after api.js)
 * Used by: All feature modules (app-ranking.js, app-groups.js, app-matches.js, app-season.js, app-admin.js, app.js)
 */

// ========== GLOBAL CONSTANTS ==========

/**
 * Category names from server
 * Set via: <script>window.CATEGORY_NAMES = { ... };</script>
 */
const CATEGORIES = window.CATEGORY_NAMES;

// ========== GLOBAL STATE ==========

/**
 * Main data store - populated by syncDataFromServer() on page load
 * Contains: players, groups, matches, currentRound, roundHistory, etc.
 */
let data;

/**
 * Track expanded players in admin view
 * Stores player IDs of players whose cards are expanded
 */
let expandedPlayers = new Set();

/**
 * Cached admin credentials for this page session
 * Cleared on page refresh for security
 */
let _cachedAdminCredentials = null;

// ========== SHARED UTILITY FUNCTIONS ==========

/**
 * Check if any match in the current round has been completed
 * Used to prevent operations that shouldn't happen mid-round
 * 
 * @returns {boolean} true if any match in current round is completed, false otherwise
 */
function hasAnyMatchStarted() {
  const currentMatches = data.matches.filter(m => m.round === data.currentRound);
  return currentMatches.some(m => m.completed);
}

/**
 * Get player name by ID from global data
 * Returns "未知" (Unknown) if player not found
 * 
 * @param {string} id - Player ID
 * @returns {string} Player name or "未知" if not found
 */
function getPlayerName(id) {
  const player = data.players.find(p => p.id === id);
  return player ? player.name : '未知';
}
