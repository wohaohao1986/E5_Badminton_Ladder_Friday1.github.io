/**
 * MatchesPage - Page object for Matches and Score pages
 * Handles match display, score entry, and round completion
 */

const BasePage = require('./BasePage');

class MatchesPage extends BasePage {
  // Selectors for match page
  get matchesDisplay() {
    return '#matches-display, [id*="match"], .matches-container';
  }

  get matchCards() {
    return '.match-card, [class*="match"], [data-testid*="match"]';
  }

  get scoreForm() {
    return 'form[id*="score"], form[class*="score"], [id*="score-form"]';
  }

  get scoreInputs() {
    return 'input[name*="score"], input[type="number"]';
  }

  get finishRoundButton() {
    return 'button:has-text("结束"), button:has-text("完成"), [onclick*="finishRound"]';
  }

  get modal() {
    return '.modal-content, [role="dialog"]';
  }

  get confirmButton() {
    return 'button:has-text("确认"), button:has-text("Confirm"), [class*="btn-primary"]';
  }

  get currentRoundDisplay() {
    return '[data-testid="current-round"], [id*="round"], [id*="Round"]';
  }

  /**
   * Generate matches for current groups (called from admin page)
   */
  async generateMatches() {
    try {
      // Navigate to admin page where generation happens
      await super.goto('friday.html');
      await this.click('#nav-admin');
      await this.page.waitForTimeout(500);
      
      // Find and click the generate button
      const generateBtn = '#btn-generate-group-match, button:has-text("生成本轮分组和比赛")';
      await this.click(generateBtn);
      
      // Wait for generation
      await this.page.waitForTimeout(1500);
    } catch (e) {
      console.log('Could not generate matches:', e.message);
    }
  }

  /**
   * Navigate to Match page (shows matches for current round)
   */
  async gotoMatch() {
    await super.goto('friday.html');
    // Click match tab to see current matches
    await this.click('#nav-match');
    // Wait for match page to load
    await this.page.waitForTimeout(500);
  }

  /**
   * Navigate to Score page (for score entry)
   */
  async gotoScore() {
    await super.goto('friday.html');
    // Click score tab for score entry
    await this.click('#nav-score');
    // Wait for score page to load
    await this.page.waitForTimeout(500);
  }

  /**
   * Get match count
   * @returns {Promise<number>}
   */
  async getMatchCount() {
    try {
      const count = await this.page.locator(this.matchCards).count();
      return count > 0 ? count : 0;
    } catch (e) {
      // Fallback: try table rows
      return await this.page.locator('table tbody tr').count();
    }
  }

  /**
   * Check if matches are displayed
   * @returns {Promise<boolean>}
   */
  async matchesAreDisplayed() {
    try {
      return await this.isVisible(this.matchesDisplay);
    } catch (e) {
      const count = await this.getMatchCount();
      return count > 0;
    }
  }

  /**
   * Get specific match details
   * @param {number} matchIndex - 0-based match index
   * @returns {Promise<{team1: string, team2: string, score1: string, score2: string}>}
   */
  async getMatchDetails(matchIndex) {
    try {
      const matches = await this.page.locator(this.matchCards).all();
      if (matchIndex >= matches.length) return null;
      
      const match = matches[matchIndex];
      const text = await match.textContent();
      
      return {
        team1: '',  // Would need to parse from text
        team2: '',  // Would need to parse from text
        score1: '',
        score2: '',
        text: text
      };
    } catch (e) {
      return null;
    }
  }

  /**
   * Enter scores for a match
   * @param {number} matchIndex - 0-based match index
   * @param {number} score1 - First team score
   * @param {number} score2 - Second team score
   */
  async enterMatchScore(matchIndex, score1, score2) {
    try {
      const matches = await this.page.locator(this.matchCards).all();
      if (matchIndex >= matches.length) return;
      
      const match = matches[matchIndex];
      const inputs = await match.locator('input[type="number"], input[type="text"]').all();
      
      if (inputs.length >= 2) {
        await inputs[0].fill(score1.toString());
        await inputs[1].fill(score2.toString());
      }
    } catch (e) {
      console.log('Error entering match score:', e.message);
    }
  }

  /**
   * Save match score
   * @param {number} matchIndex - 0-based match index
   */
  async saveMatchScore(matchIndex) {
    try {
      const matches = await this.page.locator(this.matchCards).all();
      if (matchIndex >= matches.length) return;
      
      const match = matches[matchIndex];
      const saveButton = match.locator('button:has-text("Save"), button:has-text("保存"), button:has-text("提交")');
      
      if (await saveButton.isVisible()) {
        await saveButton.click();
        await this.page.waitForTimeout(300);
      }
    } catch (e) {
      console.log('Error saving match score:', e.message);
    }
  }

  /**
   * Enter and save score for a match
   * @param {number} matchIndex - Match index
   * @param {number} score1 - First team score
   * @param {number} score2 - Second team score
   */
  async recordMatchScore(matchIndex, score1, score2) {
    await this.enterMatchScore(matchIndex, score1, score2);
    await this.saveMatchScore(matchIndex);
  }

  /**
   * Check if all matches have scores
   * @returns {Promise<boolean>}
   */
  async allMatchesScored() {
    try {
      const matchCount = await this.getMatchCount();
      
      for (let i = 0; i < matchCount; i++) {
        const details = await this.getMatchDetails(i);
        if (!details?.score1 || !details?.score2) {
          return false;
        }
      }
      
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Open finish round confirmation
   */
  async openFinishRoundConfirmation() {
    try {
      await this.click(this.finishRoundButton);
      await this.waitForElement(this.modal);
    } catch (e) {
      console.log('Error opening finish round confirmation:', e.message);
    }
  }

  /**
   * Finish the current round
   */
  async finishRound() {
    await this.openFinishRoundConfirmation();
    await this.click(this.confirmButton);
    await this.page.waitForTimeout(1000);
  }

  /**
   * Get current round number
   * @returns {Promise<number>}
   */
  async getCurrentRound() {
    try {
      const text = await this.getText(this.currentRoundDisplay);
      const match = text?.match(/\d+/);
      return match ? parseInt(match[0]) : 0;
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

module.exports = MatchesPage;
