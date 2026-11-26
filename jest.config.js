module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/test/**/*.test.js'],
  collectCoverageFrom: ['src/**/*.js', '!src/server.js'],
  coveragePathIgnorePatterns: ['/node_modules/', '/data/'],
  verbose: true,

  // Per-test timeout: fail any test that hasn't resolved in 15 s.
  // Keeps the suite from hanging on a single bad test while still giving
  // route/supertest tests enough headroom.
  testTimeout: 15000,

  // Force Jest to exit after all tests finish even if something left an open
  // handle (e.g. a supertest server or a timer that wasn't cleared).
  forceExit: true,

  // Cap parallel workers so the suite doesn't exhaust CPU/memory on a
  // constrained machine.  Single-digit concurrency is sufficient here.
  maxWorkers: 2,

  // If open handles prevent a clean exit, give them 3 s before forceExit
  // takes over.  Requires Jest >= 29.
  openHandlesTimeout: 3000,
};

