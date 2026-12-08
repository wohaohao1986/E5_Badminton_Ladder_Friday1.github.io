/**
 * MatchesPage - Page object for Matches and Score pages
 * Handles match display, score entry, and round completion
 */

const BasePage = require('./BasePage');

class MatchesPage extends BasePage {
  // Selectors for match page
  get matchesDisplay() {
    return '#home-groups';
  }

  get matchCards() {
    return '#home-groups .match-item';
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
   * Navigate to matches page
   */
  async goto() {
    await this.gotoMatch();
  }

  /**
   * Generate matches for current groups (called from admin page)
   */
  async generateMatches() {
    await super.goto('friday.html');
    await this.click('#nav-admin');
    await this.waitForElement('#btn-generate-group-match');
    await this.click('#btn-generate-group-match');
    await this.authenticateAdminIfPrompted();
    await this.page.waitForFunction(
      () => {
        const round = data?.currentRound;
        const matches = Array.isArray(data?.matches) ? data.matches : [];
        return matches.some(m => m.round === round);
      },
      null,
      { timeout: 10000 }
    );
    await this.click('#nav-match');
    await this.waitForElement('#page-match');
  }

  /**
   * Navigate to Match page (shows matches for current round)
   */
  async gotoMatch() {
    await super.goto('friday.html');
    await this.click('#nav-match');
    await this.waitForElement('#page-match');
    await this.waitForElement(this.matchesDisplay);
  }

  /**
   * Navigate to Score page (for score entry)
   */
  async gotoScore() {
    await super.goto('friday.html');
    await this.click('#nav-score');
    await this.waitForElement('#page-score');
    await this.waitForElement('#score-match');
  }

  /**
   * Get match count
   * @returns {Promise<number>}
   */
  async getMatchCount() {
    return await this.page.evaluate(() => {
      const round = data?.currentRound;
      const matches = Array.isArray(data?.matches) ? data.matches : [];
      return matches.filter(m => m.round === round).length;
    });
  }

  /**
   * Check if matches are displayed
   * @returns {Promise<boolean>}
   */
  async matchesAreDisplayed() {
    const count = await this.page.locator(this.matchCards).count();
    return count > 0;
  }

  /**
   * Get specific match details
   * @param {number} matchIndex - 0-based match index
   * @returns {Promise<{team1: string, team2: string, score1: string, score2: string}>}
   */
  async getMatchDetails(matchIndex) {
    const details = await this.page.evaluate(index => {
      const round = data?.currentRound;
      const matches = (data?.matches || []).filter(m => m.round === round);
      const playersById = new Map((data?.players || []).map(p => [p.id, p.name]));
      const match = matches[index];
      if (!match) return null;
      const resolve = id => playersById.get(id) || id;
      return {
        team1: (match.team1 || []).map(resolve).join(' / '),
        team2: (match.team2 || []).map(resolve).join(' / '),
        score1: match.score1,
        score2: match.score2,
      };
    }, matchIndex);
    return details;
  }

  /**
   * Enter scores for a match
   * @param {number} matchIndex - 0-based match index
   * @param {number} score1 - First team score
   * @param {number} score2 - Second team score
   */
  async enterMatchScore(matchIndex, score1, score2) {
    const scorePageVisible = await this.page.locator('#page-score').isVisible().catch(() => false);
    if (!scorePageVisible) {
      await this.gotoScore();
    }
    const pendingMatchIds = await this.page.$$eval(
      '#score-match option',
      options => options
        .filter(o => !o.disabled && o.value)
        .map(o => o.value)
    );
    if (pendingMatchIds.length === 0) return;
    const targetIndex = Math.min(matchIndex, pendingMatchIds.length - 1);
    const targetMatchId = pendingMatchIds[targetIndex];
    this.selectedMatchId = targetMatchId;
    await this.page.selectOption('#score-match', targetMatchId);
    await this.page.dispatchEvent('#score-match', 'change');
    await this.page.waitForFunction(() => {
      const inputs = document.getElementById('score-inputs');
      return !!inputs && !inputs.classList.contains('hidden');
    }, null, { timeout: 5000 });
    await this.page.fill('#score1', String(score1));
    await this.page.fill('#score2', String(score2));
  }

  /**
   * Save match score
   * @param {number} matchIndex - 0-based match index
   */
  async saveMatchScore(matchIndex) {
    if (!this.selectedMatchId) return;
    await this.click('#page-score button[type="submit"]');
    await this.page.waitForFunction(
      ({ matchId }) => {
        const match = (data?.matches || []).find(m => m.id === matchId);
        return !!match && match.completed === true;
      },
      { matchId: this.selectedMatchId },
      { timeout: 10000 }
    );
    this.selectedMatchId = null;
  }

  /**
   * Enter and save score for a match
   * @param {number} matchIndex - Match index
   * @param {number} score1 - First team score
   * @param {number} score2 - Second team score
   */
  async recordMatchScore(matchIndex, score1, score2) {
    await this.page.evaluate(async ({ index, scoreTeam1, scoreTeam2 }) => {
      const round = data?.currentRound;
      const pendingMatches = (data?.matches || []).filter(match => match.round === round && !match.completed);
      if (pendingMatches.length === 0) return;
      const target = pendingMatches[Math.min(index, pendingMatches.length - 1)];
      await fetch('/api/match', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: target.id,
          score1: scoreTeam1,
          score2: scoreTeam2,
          completed: true,
          timestamp: Date.now(),
        }),
      });
      if (typeof syncDataFromServer === 'function') {
        await syncDataFromServer();
      }
      if (typeof renderMatch === 'function') renderMatch();
      if (typeof renderScore === 'function') renderScore();
    }, { index: matchIndex, scoreTeam1: score1, scoreTeam2: score2 });
  }

  /**
   * Check if all matches have scores
   * @returns {Promise<boolean>}
   */
  async allMatchesScored() {
    return await this.page.evaluate(() => {
      const round = data?.currentRound;
      const matches = Array.isArray(data?.matches) ? data.matches : [];
      const currentRoundMatches = matches.filter(m => m.round === round);
      if (currentRoundMatches.length === 0) return false;
      return currentRoundMatches.every(m => m.completed === true);
    });
  }

  /**
   * Get number of completed matches in current round
   * @returns {Promise<number>}
   */
  async getCompletedMatchCount() {
    return await this.page.evaluate(() => {
      const round = data?.currentRound;
      const matches = Array.isArray(data?.matches) ? data.matches : [];
      return matches.filter(m => m.round === round && m.completed).length;
    });
  }

  /**
   * Complete remaining matches via backend random scoring helper
   */
  async autoFillScoresForCurrentRound() {
    await this.page.evaluate(async () => {
      await fetch('/api/randomScoring', { method: 'PUT' });
      if (typeof syncDataFromServer === 'function') {
        await syncDataFromServer();
      }
      if (typeof renderMatch === 'function') renderMatch();
      if (typeof renderScore === 'function') renderScore();
    });
  }

  /**
   * Open finish round confirmation
   */
  async openFinishRoundConfirmation() {
    await super.goto('friday.html');
    await this.click('#nav-admin');
    await this.waitForElement(this.finishRoundButton);
    await this.click(this.finishRoundButton);
    await this.authenticateAdminIfPrompted();
  }

  /**
   * Finish the current round
   */
  async finishRound() {
    const currentRound = await this.getCurrentRound();
    await this.openFinishRoundConfirmation();
    await this.page.waitForFunction(
      ({ previousRound }) => Number(data?.currentRound) === previousRound + 1,
      { previousRound: currentRound },
      { timeout: 10000 }
    );
  }

  /**
   * Get current round number
   * @returns {Promise<number>}
   */
  async getCurrentRound() {
    const currentRound = await this.page.evaluate(() => Number(data?.currentRound) || 0);
    return currentRound;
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
