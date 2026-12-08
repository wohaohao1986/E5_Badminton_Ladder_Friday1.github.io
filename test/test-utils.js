/**
 * Test utilities and helper functions for Playwright E2E tests
 * Provides common patterns used across test suites
 */

/**
 * Login as admin user
 * @param {Page} page - Playwright page object
 * @param {string} username - Admin username (default: 'admin')
 * @param {string} password - Admin password (default: 'password')
 */
async function loginAdmin(page, username = 'admin', password = 'password') {
  // Navigate to login page if needed
  const url = page.url();
  if (!url.includes('/login') && !url.includes('?admin=1')) {
    await page.goto('/');
    // Click admin login button if visible
    const adminBtn = await page.$('button:has-text("Admin Login")');
    if (adminBtn) {
      await adminBtn.click();
    }
  }

  // Fill in credentials if login form is present
  const usernameField = await page.$('input[name="username"]');
  const passwordField = await page.$('input[name="password"]');
  
  if (usernameField && passwordField) {
    await usernameField.fill(username);
    await passwordField.fill(password);
    
    const submitBtn = await page.$('button:has-text("Login")') || 
                     await page.$('button[type="submit"]');
    if (submitBtn) {
      await submitBtn.click();
      await page.waitForNavigation({ waitUntil: 'networkidle' });
    }
  }
}

/**
 * Navigate to a specific page/tab
 * @param {Page} page - Playwright page object
 * @param {string} pageName - Page name: 'home', 'friday', 'monday', 'opens'
 */
async function navigateTo(page, pageName) {
  const pageMap = {
    'home': '/',
    'friday': '/src/friday.html',
    'monday': '/src/monday.html',
    'opens': '/src/opens.html',
  };

  const url = pageMap[pageName.toLowerCase()];
  if (!url) {
    throw new Error(`Unknown page: ${pageName}. Available: ${Object.keys(pageMap).join(', ')}`);
  }

  await page.goto(url);
  await page.waitForLoadState('networkidle');
}

/**
 * Verify page has loaded successfully
 * @param {Page} page - Playwright page object
 * @param {string} expectedTitle - Expected page title or heading text
 */
async function verifyPageLoad(page, expectedTitle) {
  // Wait for page to be ready
  await page.waitForLoadState('networkidle');

  // Check if main content is visible
  const mainContent = await page.$('main') || await page.$('.container');
  if (!mainContent) {
    throw new Error('Main content not found on page');
  }

  // Verify title/heading if provided
  if (expectedTitle) {
    const heading = await page.$(`h1:has-text("${expectedTitle}") >> visible=true`);
    if (!heading) {
      console.warn(`Expected heading "${expectedTitle}" not found, but page loaded`);
    }
  }
}

/**
 * Extract table data from page
 * @param {Page} page - Playwright page object
 * @param {string} tableSelector - CSS selector for table (default: 'table')
 * @returns {Array<Object>} Array of objects with table row data
 */
async function getTableData(page, tableSelector = 'table') {
  const table = await page.$(tableSelector);
  if (!table) {
    throw new Error(`Table not found with selector: ${tableSelector}`);
  }

  const rows = await table.$$('tbody tr');
  const data = [];

  for (const row of rows) {
    const cells = await row.$$('td');
    const rowData = {};
    
    for (let i = 0; i < cells.length; i++) {
      const text = await cells[i].textContent();
      rowData[`col${i}`] = text.trim();
    }
    
    data.push(rowData);
  }

  return data;
}

/**
 * Fill form with data
 * @param {Page} page - Playwright page object
 * @param {Object} data - Form data object { fieldName: value }
 * @param {string} formSelector - CSS selector for form (default: 'form')
 */
async function fillForm(page, data, formSelector = 'form') {
  const form = await page.$(formSelector);
  if (!form) {
    throw new Error(`Form not found with selector: ${formSelector}`);
  }

  for (const [fieldName, value] of Object.entries(data)) {
    // Try to find input by name
    let input = await form.$(`input[name="${fieldName}"]`);
    
    if (!input) {
      // Try to find input by id
      input = await form.$(`#${fieldName}`);
    }

    if (!input) {
      // Try to find select by name
      input = await form.$(`select[name="${fieldName}"]`);
    }

    if (!input) {
      console.warn(`Field not found: ${fieldName}`);
      continue;
    }

    const tagName = await input.evaluate(el => el.tagName.toLowerCase());
    
    if (tagName === 'input' || tagName === 'textarea') {
      await input.fill(String(value));
    } else if (tagName === 'select') {
      await input.selectOption(String(value));
    } else {
      await input.click();
      await input.type(String(value));
    }
  }
}

/**
 * Click button by label text
 * @param {Page} page - Playwright page object
 * @param {string} label - Button text
 * @param {string} containerSelector - Optional container selector
 */
async function clickButton(page, label, containerSelector = null) {
  let selector = `button:has-text("${label}") >> visible=true`;
  
  if (containerSelector) {
    const container = await page.$(containerSelector);
    if (!container) {
      throw new Error(`Container not found: ${containerSelector}`);
    }
    
    const button = await container.$(`button:has-text("${label}")`);
    if (!button) {
      throw new Error(`Button "${label}" not found in container`);
    }
    
    await button.click();
  } else {
    const button = await page.$(selector);
    if (!button) {
      throw new Error(`Button "${label}" not found`);
    }
    
    await button.click();
  }
}

/**
 * Verify element is visible
 * @param {Page} page - Playwright page object
 * @param {string} selector - CSS selector
 * @param {boolean} shouldBeVisible - Expected visibility (default: true)
 */
async function expectVisible(page, selector, shouldBeVisible = true) {
  const element = await page.$(selector);
  
  if (shouldBeVisible) {
    if (!element) {
      throw new Error(`Element not found: ${selector}`);
    }
    
    const isVisible = await element.isVisible();
    if (!isVisible) {
      throw new Error(`Element not visible: ${selector}`);
    }
  } else {
    if (element) {
      const isVisible = await element.isVisible();
      if (isVisible) {
        throw new Error(`Element should not be visible: ${selector}`);
      }
    }
  }
}

/**
 * Wait for specific text to appear
 * @param {Page} page - Playwright page object
 * @param {string} text - Text to wait for
 * @param {number} timeout - Timeout in ms (default: 5000)
 */
async function waitForText(page, text, timeout = 5000) {
  await page.waitForSelector(`text=${text}`, { timeout });
}

/**
 * Take screenshot for debugging
 * @param {Page} page - Playwright page object
 * @param {string} name - Screenshot name
 */
async function takeScreenshot(page, name) {
  const filename = `test-results/debug-${name}-${Date.now()}.png`;
  await page.screenshot({ path: filename });
  console.log(`Screenshot: ${filename}`);
}

module.exports = {
  loginAdmin,
  navigateTo,
  verifyPageLoad,
  getTableData,
  fillForm,
  clickButton,
  expectVisible,
  waitForText,
  takeScreenshot,
};
