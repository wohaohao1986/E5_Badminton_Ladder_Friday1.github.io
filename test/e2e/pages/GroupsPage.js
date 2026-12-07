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
    return '#groups-display, [id*="groups"], .groups-container';
  }

  get groupCards() {
    return '.group-card, [class*="group"], [data-testid*="group"]';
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
    // Click admin tab to access group management
    await this.click('#nav-admin');
    // Wait for admin page to load
    await this.page.waitForTimeout(500);
  }

  /**
   * Generate groups 
   */
  async createGroups() {
    try {
      // Click generate groups button
      await this.click(this.generateGroupButton);
      // Wait for groups to be generated
      await this.page.waitForTimeout(1500);
    } catch (e) {
      console.log('Could not generate groups:', e.message);
    }
  }

  /**
   * Get group count by counting visible group cards/sections
   * @returns {Promise<number>}
   */
  async getGroupCount() {
    try {
      const groups = await this.page.locator(this.groupCards).count();
      return groups > 0 ? groups : 0;
    } catch (e) {
      // Fallback: try to count table rows
      const rows = await this.page.locator('table tbody tr').count();
      return Math.max(0, rows);
    }
  }

  /**
   * Get players in specific group
   * @param {number} groupIndex - 0-based group index
   * @returns {Promise<string[]>}
   */
  async getGroupPlayers(groupIndex) {
    try {
      const groups = await this.page.locator(this.groupCards).all();
      if (groupIndex >= groups.length) return [];
      
      const groupElement = groups[groupIndex];
      const playerText = await groupElement.textContent();
      // Parse player names from text (comma-separated or line-separated)
      return playerText?.split(/[,\n]/).map(p => p.trim()).filter(p => p) || [];
    } catch (e) {
      return [];
    }
  }

  /**
   * Check if groups are displayed
   * @returns {Promise<boolean>}
   */
  async groupsAreDisplayed() {
    try {
      const display = await this.page.locator(this.groupsDisplay).isVisible();
      return display;
    } catch (e) {
      // Fallback: check if any group cards exist
      const count = await this.getGroupCount();
      return count > 0;
    }
  }

  /**
   * Get total players in all groups
   * @returns {Promise<number>}
   */
  async getTotalPlayersInGroups() {
    try {
      const groups = await this.page.locator(this.groupCards).all();
      let total = 0;
      
      for (const group of groups) {
        const text = await group.textContent();
        // Count player-like entries (heuristic: entries that look like names)
        const players = text?.split(/[,\n]/).filter(p => p.trim() && !p.includes('分组') && !p.includes('Group')) || [];
        total += players.length;
      }
      
      return total;
    } catch (e) {
      return 0;
    }
  }

  /**
   * Get number of available players for grouping
   * @returns {Promise<number>}
   */
  async getAvailablePlayers() {
    try {
      // Try to find player pool or available players count
      const playerItems = await this.page.locator('.player-item, [data-testid="player"], [id*="player"]').count();
      return playerItems > 0 ? playerItems : 0;
    } catch (e) {
      return 0;
    }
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
