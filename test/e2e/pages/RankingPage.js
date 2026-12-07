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
    // Wait for admin panel to load
    await this.page.waitForTimeout(300);
  }

  /**
   * Click the Admin tab
   */
  async clickAdminTab() {
    await this.waitAndClick(this.adminTab);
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
    // Auto-dismiss any dialogs during this operation
    this.page.on('dialog', async dialog => {
      await dialog.accept();
    });
    
    // Clear and fill name
    const nameInput = this.page.locator(this.playerNameInput);
    await nameInput.click();
    await nameInput.fill('');
    await this.fill(this.playerNameInput, name);
    
    // Select category
    await this.selectOption(this.categorySelect, category);
    
    // Submit form by clicking the button
    await this.click(this.confirmButton);
    
    // Wait for the player to appear in the ranking list
    // The API call and data refresh should populate it
    await this.page.waitForTimeout(1000);
    
    // Remove the dialog listener
    this.page.removeAllListeners('dialog');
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
    const selector = `text="${playerName}"`;
    return await this.isVisible(selector);
  }

  /**
   * Get player count in table
   * @returns {Promise<number>}
   */
  async getPlayerCount() {
    return await this.getElementCount(this.playerRows);
  }

  /**
   * Get all player names from table
   * @returns {Promise<string[]>}
   */
  async getPlayerNames() {
    const count = await this.getPlayerCount();
    const names = [];
    
    for (let i = 1; i <= count; i++) {
      const nameCell = `${this.playerRows}:nth-child(${i}) td:first-child`;
      const name = await this.getText(nameCell);
      if (name) names.push(name.trim());
    }
    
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
