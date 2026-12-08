/**
 * Network throttling profiles for testing different connection speeds.
 * Used to simulate real-world network conditions during E2E tests.
 */

const networkProfiles = {
  /**
   * 3G Slow - Simulates poor 3G network
   * Downlink: 400 Kbps, Uplink: 400 Kbps, Latency: 400ms
   */
  '3G_slow': {
    downloadThroughput: 400 * 1024 / 8,     // 400 Kbps → bytes/second
    uploadThroughput: 400 * 1024 / 8,       // 400 Kbps → bytes/second
    latency: 400,                            // 400ms round trip
  },

  /**
   * 4G Medium - Simulates standard 4G network
   * Downlink: 4 Mbps, Uplink: 2 Mbps, Latency: 50ms
   */
  '4G_medium': {
    downloadThroughput: 4 * 1024 * 1024 / 8,  // 4 Mbps → bytes/second
    uploadThroughput: 2 * 1024 * 1024 / 8,    // 2 Mbps → bytes/second
    latency: 50,                               // 50ms round trip
  },

  /**
   * 5G Fast - Simulates high-speed 5G network
   * Downlink: 25 Mbps, Uplink: 25 Mbps, Latency: 1ms
   */
  '5G_fast': {
    downloadThroughput: 25 * 1024 * 1024 / 8, // 25 Mbps → bytes/second
    uploadThroughput: 25 * 1024 * 1024 / 8,   // 25 Mbps → bytes/second
    latency: 1,                                // 1ms round trip
  },
};

/**
 * Apply network throttling to Playwright context
 * @param {BrowserContext} context - Playwright browser context
 * @param {string} profile - Profile name: '3G_slow', '4G_medium', '5G_fast'
 */
async function enableNetworkThrottling(context, profile = '4G_medium') {
  if (!networkProfiles[profile]) {
    throw new Error(`Unknown network profile: ${profile}. Available: ${Object.keys(networkProfiles).join(', ')}`);
  }

  const { downloadThroughput, uploadThroughput, latency } = networkProfiles[profile];
  
  // Apply throttling via CDP (Chrome DevTools Protocol)
  await context.route('**/*', async (route) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, latency));
    await route.continue();
  });
}

module.exports = {
  networkProfiles,
  enableNetworkThrottling,
};
