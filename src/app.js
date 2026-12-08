/**
 * app.js
 * 
 * Main application entry point and page navigation for E5 Badminton Ladder
 * This file handles core initialization and page switching.
 * 
 * All feature-specific logic has been extracted to modular files:
 * - app-shared.js: Global state and shared utilities (CATEGORIES, data, expandedPlayers, etc.)
 * - app-admin.js: Admin panel and player management functions
 * - app-matches.js: Match display and score entry logic
 * - app-ranking.js: Ranking/ladder page display
 * - app-groups.js: Group management and rearrangement
 * - app-season.js: Season and history management
 * 
 * This approach ensures each module is independently testable and maintainable.
 */

/**
 * Initialize website on page load
 * Fetches data from server and displays home page
 */
async function init() {
  try {
    await syncDataFromServer();
    showPage('home');
  } catch (error) {
    console.error('Error during initialization:', error);
  }
}

/**
 * Navigate to a page and render appropriate content
 * @param {string} page - Page name (home, match, score, ranking, history, admin)
 */
function showPage(page) {
  ['home', 'match', 'score', 'ranking', 'history', 'admin'].forEach(p => {
    const pageEl = document.getElementById(`page-${p}`);
    const navEl = document.getElementById(`nav-${p}`);
    pageEl.classList.add('hidden');
    navEl.classList.remove('active');
  });
  
  const targetPageEl = document.getElementById(`page-${page}`);
  const targetNavEl = document.getElementById(`nav-${page}`);
  
  if (targetPageEl) {
    targetPageEl.classList.remove('hidden');
  }
  
  if (targetNavEl) {
    targetNavEl.classList.add('active');
  }

  if (page === 'match') renderMatch();
  if (page === 'score') renderScore();
  if (page === 'ranking') renderRanking();
  if (page === 'history') renderHistory();
  if (page === 'admin') {
    renderAdmin();
  }
}

// ========== GROUP REARRANGEMENT FUNCTIONS - extracted to app-groups.js ==========

init();
