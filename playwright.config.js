const { devices } = require('@playwright/test');

module.exports = {
  // Keep Playwright tests in their own folder so they don't mix with Jest.
  // Run with:  npx playwright test
  testDir: './test/e2e',
  reporter: 'list',
  use: {
    headless: true,
    // Generous timeout for page actions — the server may need a moment to respond.
    actionTimeout: 10000,
    navigationTimeout: 15000,
    // Record video and screenshots on failure
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Auto-dismiss JavaScript dialogs (alerts, confirms, prompts)
    javaScriptEnabled: true,
  },
  // Fail the whole Playwright run if it exceeds this wall-clock time.
  globalTimeout: 600000,
  timeout: 30000,
  workers: 1,
  
  // Web server configuration
  // Server should be started manually or via CI pipeline
  // webServer: {
  //   command: 'npm start',
  //   port: 80,
  //   reuseExistingServer: true,
  // },

  // Device profiles for responsive testing
  projects: [
    {
      name: 'Desktop Chrome',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      name: 'iPhone 12',
      use: {
        ...devices['iPhone 12'],
      },
    },
    {
      name: 'Galaxy S20',
      use: {
        ...devices['Galaxy S20'],
      },
    },
    {
      name: 'iPad Air',
      use: {
        ...devices['iPad Air'],
      },
    },
  ],
};

