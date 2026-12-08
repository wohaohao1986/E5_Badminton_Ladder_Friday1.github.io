/**
 * GroupsPage - Page object for Groups/Grouping management (part of admin page)
 * Handles group creation, player distribution, and group management
 */

const BasePage = require('./BasePage');

class GroupsPage extends BasePage {
  // Selectors for admin page groups section
  get groupsSection() {
    return '[id*="分组"], [id*="group"], h2:has-text("分组管理")';
  }

  get generateGroupButton() {
    return '#btn-generate-group-match, button:has-text("生成本轮分组")';
  }

  get groupsDisplay() {
    return '#current-groups';
  }

  get groupCards() {
    return '#current-groups > div[style*="padding:10px"]';
  }

  get modal() {
    return '.modal-content, [role="dialog"]';
  }

  get confirmButton() {
    return 'button:has-text("确认"), button:has-text("Confirm"), [class*="btn-primary"]';
  }

  /**
   * Navigate to Groups management (admin page)
   */
  async goto() {
    await super.goto('friday.html');
    await this.click('#nav-admin');
    await this.waitForElement('#page-admin');
    await this.waitForElement(this.generateGroupButton);
  }

  /**
   * Generate groups 
   */
  async createGroups() {
    await this.click(this.generateGroupButton);
    await this.authenticateAdminIfPrompted();
    await this.page.waitForFunction(
      () => typeof data !== 'undefined' && Array.isArray(data.groups) && data.groups.length > 0,
      null,
      { timeout: 10000 }
    );
  }

  /**
   * Get group count by counting visible group cards/sections
   * @returns {Promise<number>}
   */
  async getGroupCount() {
    const groups = await this.page.evaluate(() => {
      const currentGroups = Array.isArray(data?.groups) ? data.groups : [];
      return currentGroups.length;
    });
    return groups;
  }

  /**
   * Get players in specific group
   * @param {number} groupIndex - 0-based group index
   * @returns {Promise<string[]>}
   */
  async getGroupPlayers(groupIndex) {
    const groupedPlayers = await this.page.evaluate(() => {
      const groups = Array.isArray(data?.groups) ? data.groups : [];
      const getName = id => {
        const player = (data?.players || []).find(p => p.id === id);
        return player ? player.name : id;
      };
      return groups.map(g => (g.playerIds || []).map(getName));
    });
    return groupedPlayers[groupIndex] || [];
  }

  /**
   * Check if groups are displayed
   * @returns {Promise<boolean>}
   */
  async groupsAreDisplayed() {
    return (await this.getGroupCount()) > 0;
  }

  /**
   * Get total players in all groups
   * @returns {Promise<number>}
   */
  async getTotalPlayersInGroups() {
    return await this.page.evaluate(() => {
      const groups = Array.isArray(data?.groups) ? data.groups : [];
      return groups.reduce((sum, group) => sum + (Array.isArray(group.playerIds) ? group.playerIds.length : 0), 0);
    });
  }

  /**
   * Get number of available players for grouping
   * @returns {Promise<number>}
   */
  async getAvailablePlayers() {
    return await this.page.evaluate(() => {
      const players = Array.isArray(data?.players) ? data.players : [];
      return players.filter(p => p.active).length;
    });
  }

  /**
   * Check for error message
   * @returns {Promise<boolean>}
   */
  async hasError() {
    try {
      return await this.isVisible('.error-message, [role="alert"]');
    } catch (e) {
      return false;
    }
  }

  /**
   * Get error message
   * @returns {Promise<string>}
   */
  async getErrorMessage() {
    try {
      return await this.getText('.error-message, [role="alert"]');
    } catch (e) {
      return '';
    }
  }
}

module.exports = GroupsPage;
