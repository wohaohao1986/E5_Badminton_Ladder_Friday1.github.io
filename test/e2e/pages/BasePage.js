/**
 * BasePage - Base class for all page objects
 * Provides common functionality for page interactions
 */

class BasePage {
  constructor(page) {
    this.page = page;
    this.BASE_URL = 'http://localhost:3000';

    if (!this.page.__e2eHandlersBound) {
      this.page.on('dialog', async dialog => {
        try {
          await dialog.accept();
        } catch (_error) {
          // Ignore dialogs from pages that are already navigating away.
        }
      });
      this.page.__e2eHandlersBound = true;
    }
  }

  /**
   * Navigate to a page
   * @param {string} path - Path to HTML file (e.g., 'friday.html')
   */
  async goto(path) {
    await this.page.goto(`${this.BASE_URL}/${path}`, { waitUntil: 'domcontentloaded' });
    await this.page.waitForFunction(
      () => typeof window.showPage === 'function',
      null,
      { timeout: 10000 }
    );
    await this.page.evaluate(async () => {
      if (typeof data === 'undefined' && typeof window.init === 'function') {
        await window.init();
      }
    });
  }

  /**
   * Wait for an element to be visible
   * @param {string} selector - CSS selector
   * @param {number} timeout - Optional timeout in ms
   */
  async waitForElement(selector, timeout = 5000) {
    await this.page.locator(selector).waitFor({ state: 'visible', timeout });
  }

  /**
   * Click an element
   * @param {string} selector - CSS selector or text
   */
  async click(selector) {
    await this.page.click(selector);
  }

  /**
   * Fill text input
   * @param {string} selector - CSS selector
   * @param {string} text - Text to enter
   */
  async fill(selector, text) {
    await this.page.fill(selector, text);
  }

  /**
   * Select dropdown option
   * @param {string} selector - CSS selector
   * @param {string} value - Option value
   */
  async selectOption(selector, value) {
    await this.page.selectOption(selector, value);
  }

  /**
   * Get text content
   * @param {string} selector - CSS selector
   * @returns {Promise<string>} Text content
   */
  async getText(selector) {
    return await this.page.textContent(selector);
  }

  /**
   * Check if element is visible
   * @param {string} selector - CSS selector
   * @returns {Promise<boolean>}
   */
  async isVisible(selector) {
    try {
      return await this.page.isVisible(selector);
    } catch {
      return false;
    }
  }

  /**
   * Get element count
   * @param {string} selector - CSS selector
   * @returns {Promise<number>}
   */
  async getElementCount(selector) {
    return await this.page.locator(selector).count();
  }

  /**
   * Wait for navigation
   */
  async waitForNavigation() {
    await this.page.waitForNavigation({ waitUntil: 'domcontentloaded' });
  }

  /**
   * Pause for debugging
   */
  async pause() {
    await this.page.pause();
  }

  /**
   * Take screenshot
   * @param {string} filename - Screenshot filename
   */
  async screenshot(filename) {
    await this.page.screenshot({ path: `test-results/${filename}` });
  }

  /**
   * Wait and click
   * @param {string} selector - CSS selector
   * @param {number} timeout - Optional timeout
   */
  async waitAndClick(selector, timeout = 5000) {
    await this.waitForElement(selector, timeout);
    await this.click(selector);
  }

  /**
   * Check for error messages
   * @returns {Promise<boolean>} True if error message visible
   */
  async hasError() {
    return await this.isVisible('.error-message, [role="alert"]');
  }

  /**
   * Get error message text
   * @returns {Promise<string>} Error message
   */
  async getErrorMessage() {
    const selector = '.error-message, [role="alert"]';
    return await this.getText(selector);
  }

  /**
   * Check for success message
   * @returns {Promise<boolean>}
   */
  async hasSuccess() {
    return await this.isVisible('.success-message, .alert-success');
  }

  /**
   * Fill and submit admin auth modal when it appears.
   */
  async authenticateAdminIfPrompted() {
    const isShown = await this.page
      .waitForSelector('#admin-modal', { state: 'visible', timeout: 1500 })
      .then(() => true)
      .catch(() => false);
    if (!isShown) return;

    await this.page.fill('#admin-modal input[type="text"]', 'e5admin');
    await this.page.fill('#admin-modal input[type="password"]', 'e5ladder');
    await this.page.click('#admin-modal button:has-text("确定")');
  }

  // =========================================================================
  // MOBILE-SPECIFIC HELPERS
  // =========================================================================

  /**
   * Get current viewport size
   * @returns {Promise<{width: number, height: number}>}
   */
  async getViewportSize() {
    return this.page.viewportSize();
  }

  /**
   * Check if running on mobile viewport
   * @returns {Promise<boolean>}
   */
  async isMobileViewport() {
    const size = this.getViewportSize();
    return size.width < 768;
  }

  /**
   * Scroll element into view
   * @param {string} selector - CSS selector
   */
  async scrollIntoView(selector) {
    await this.page.locator(selector).scrollIntoViewIfNeeded();
  }

  /**
   * Scroll to top of page
   */
  async scrollToTop() {
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }

  /**
   * Scroll to bottom of page
   */
  async scrollToBottom() {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  /**
   * Tap element (mobile-friendly touch)
   * @param {string} selector - CSS selector
   */
  async tap(selector) {
    await this.page.tap(selector);
  }

  /**
   * Wait for small delay (mobile settling)
   * @param {number} ms - Milliseconds
   */
  async waitForMobileDelay(ms = 300) {
    await this.page.waitForTimeout(ms);
  }

  /**
   * Get element bounding box (for touch target size validation)
   * @param {string} selector - CSS selector
   * @returns {Promise<{x: number, y: number, width: number, height: number}>}
   */
  async getBoundingBox(selector) {
    return await this.page.locator(selector).boundingBox();
  }

  /**
   * Check if element is touch-friendly (minimum 44×44px)
   * @param {string} selector - CSS selector
   * @returns {Promise<boolean>}
   */
  async isTouchFriendly(selector) {
    const box = await this.getBoundingBox(selector);
    return box && box.width >= 44 && box.height >= 44;
  }

  /**
   * Wait for modal to appear on mobile
   * @param {number} timeout - Optional timeout
   */
  async waitForModalMobile(timeout = 5000) {
    await this.page.waitForSelector('.modal-content, [role="dialog"]', { timeout });
    // Extra wait for mobile modal animation
    await this.waitForMobileDelay(300);
  }

  /**
   * Close modal on mobile (find close button)
   */
  async closeModalMobile() {
    const closeButton = '.modal-close, button:has-text("×"), [role="dialog"] button:first-child';
    if (await this.isVisible(closeButton)) {
      await this.click(closeButton);
      await this.waitForMobileDelay(300);
    }
  }

  /**
   * Type text slowly on mobile (simulate keyboard)
   * @param {string} selector - CSS selector
   * @param {string} text - Text to type
   * @param {number} delayMs - Delay between keystrokes
   */
  async typeSlowly(selector, text, delayMs = 50) {
    const input = this.page.locator(selector);
    for (const char of text) {
      await input.type(char);
      await this.waitForMobileDelay(delayMs);
    }
  }

  /**
   * Verify viewport hasn't shifted (no keyboard layout shift)
   * @returns {Promise<boolean>}
   */
  async verifyNoViewportShift() {
    const before = this.page.viewportSize();
    await this.waitForMobileDelay(500);
    const after = this.page.viewportSize();
    return before.width === after.width && before.height === after.height;
  }
}

module.exports = BasePage;
