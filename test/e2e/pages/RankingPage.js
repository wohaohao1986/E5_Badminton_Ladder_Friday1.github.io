/**
 * RankingPage - Page object for Ranking/Players page
 * Handles player management, ranking display, and group operations
 */

const BasePage = require('./BasePage');

class RankingPage extends BasePage {
  // Selectors
  get addPlayerButton() {
    return 'button[onclick="addPlayer()"]';
  }

  get playerNameInput() {
    return '#new-player-name';
  }

  get categorySelect() {
    return '#new-player-category';
  }

  get confirmButton() {
    return 'button[onclick="addPlayer()"]';
  }

  get modal() {
    return '.modal-content, [role="dialog"]';
  }

  get playerTable() {
    return '#player-ranking-list';
  }

  get playerRows() {
    return '#player-ranking-list .player-row, #player-ranking-list > div';
  }

  get rankingTab() {
    return '#nav-ranking';
  }

  get adminTab() {
    return '#nav-admin';
  }

  /**
   * Navigate to Friday ladder admin page (where players are managed)
   */
  async goto() {
    await super.goto('friday.html');
    await this.clickAdminTab();
    await this.page.evaluate(async () => {
      const hasStartedMatches = typeof data !== 'undefined'
        && Array.isArray(data.matches)
        && data.matches.some(match => match.round === data.currentRound && match.completed);
      if (!hasStartedMatches) return;

      await fetch('/api/season/new', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminName: 'e5admin', adminPassword: 'e5ladder' }),
      });

      if (typeof syncDataFromServer === 'function') {
        await syncDataFromServer();
      }
      if (typeof renderAdmin === 'function') {
        renderAdmin();
      }
    });
    await this.waitForElement('#page-admin');
    await this.waitForElement(this.playerTable);
  }

  /**
   * Click the Admin tab
   */
  async clickAdminTab() {
    const adminButton = this.page.locator(this.adminTab);
    await adminButton.click();
    await this.waitForElement('#page-admin');
  }

  /**
   * Open add player modal
   */
  async openAddPlayerModal() {
    // On admin page, the form is already visible, no modal to open
    // Just wait for the form elements to be visible
    await this.waitForElement(this.playerNameInput);
  }

  /**
   * Add a player
   * @param {string} name - Player name
   * @param {string} category - Category ('huitailang' or 'xiyangyang')
   */
  async addPlayer(name, category) {
    const nameInput = this.page.locator(this.playerNameInput);
    await nameInput.click();
    await nameInput.fill('');
    await this.fill(this.playerNameInput, name);
    await this.selectOption(this.categorySelect, category);
    await this.click(this.confirmButton);

    await this.page.waitForFunction(
      playerName => typeof data !== 'undefined'
        && Array.isArray(data.players)
        && data.players.some(player => player && player.name === playerName),
      name,
      { timeout: 10000 }
    );
  }

  /**
   * Close add player modal without saving
   */
  async closeAddPlayerModal() {
    // On admin page, we just clear the form
    const nameInput = this.page.locator(this.playerNameInput);
    await nameInput.fill('');
  }

  /**
   * Check if player exists in table
   * @param {string} playerName - Name to search for
   * @returns {Promise<boolean>}
   */
  async playerExists(playerName) {
    await this.page.waitForFunction(
      () => typeof data !== 'undefined' && Array.isArray(data.players),
      null,
      { timeout: 10000 }
    );
    return await this.page.evaluate(name => {
      const players = Array.isArray(data?.players) ? data.players : [];
      return players.some(player => player && player.name === name);
    }, playerName);
  }

  /**
   * Get player count in table
   * @returns {Promise<number>}
   */
  async getPlayerCount() {
    return await this.page.evaluate(() => (Array.isArray(data?.players) ? data.players.length : 0));
  }

  /**
   * Get all player names from table
   * @returns {Promise<string[]>}
   */
  async getPlayerNames() {
    const names = await this.page.$$eval(
      '#player-ranking-list .ranking-item > div > span:nth-child(2)',
      spans => spans.map(s => (s.textContent || '').replace(/[▶▼]/g, '').trim()).filter(Boolean)
    );
    return names;
  }

  /**
   * Get player category
   * @param {string} playerName - Player name
   * @returns {Promise<string>} Category (huitailang or xiyangyang)
   */
  async getPlayerCategory(playerName) {
    const selector = `text="${playerName}"`;
    const row = await this.page.locator(selector).closest('tr');
    const category = await row.locator('td:nth-child(2)').textContent();
    return category?.trim() || '';
  }

  /**
   * Get player ranking
   * @param {string} playerName - Player name
   * @returns {Promise<number>}
   */
  async getPlayerRanking(playerName) {
    const selector = `text="${playerName}"`;
    const row = await this.page.locator(selector).closest('tr');
    const ranking = await row.locator('td:first-child').textContent();
    return parseInt(ranking?.trim() || '0');
  }

  /**
   * Check if ranking table is visible
   * @returns {Promise<boolean>}
   */
  async isTableVisible() {
    return await this.isVisible(this.playerTable);
  }

  /**
   * Get success message
   * @returns {Promise<string>}
   */
  async getSuccessMessage() {
    const selector = '.success-message, [role="alert"]:has-text("success")';
    return await this.getText(selector);
  }

  /**
   * Get error message
   * @returns {Promise<string>}
   */
  async getErrorMessage() {
    const selector = '.error-message, [role="alert"]:has-text("error")';
    return await this.getText(selector);
  }
}

module.exports = RankingPage;
