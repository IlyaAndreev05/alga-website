import { defineConfig } from '@playwright/test';
const baseURL = process.env.TEST_URL || 'http://127.0.0.1:3210';
export default defineConfig({
  testDir: 'e2e',
  workers: 2,
  timeout: 90000,
  use: { baseURL, reducedMotion: 'reduce', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: process.env.TEST_URL ? undefined : { command: 'npm start -- -p 3210', url: baseURL },
});
