import { defineConfig, devices } from '@playwright/test';

const isCI = process.env['CI'] !== undefined;
const url = 'http://127.0.0.1:4322';

/** Playwright configuration, which tests a built copy of the site with its own content. */
export default defineConfig({
  testDir: 'tests/browser',
  testMatch: '*.test.ts',
  outputDir: 'node_modules/.playwright-results',
  timeout: 10_000,
  fullyParallel: true,
  forbidOnly: isCI,
  reporter: 'list',
  use: { baseURL: url, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'phone', testIgnore: 'cms*.test.ts', use: devices['Pixel 7'] },
  ],
  webServer: { command: 'node tests/browser/serve.ts', url, gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 } },
});
