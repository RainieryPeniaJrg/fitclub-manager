import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    browserName: 'chromium',
    viewport: { width: 1280, height: 720 },
  },
  webServer: {
    command: `python3 -m http.server 4173 --bind 127.0.0.1 --directory ${process.env.PLAYWRIGHT_SITE === 'dist' ? 'dist' : '.'}`,
    url: 'http://127.0.0.1:4173/',
    reuseExistingServer: false,
    timeout: 15000,
  },
  reporter: 'list',
  outputDir: 'output/playwright/results',
});
