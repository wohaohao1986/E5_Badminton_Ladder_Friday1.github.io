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
  },
  // Fail the whole Playwright run if it exceeds this wall-clock time.
  globalTimeout: 120000,
  timeout: 30000,
};

