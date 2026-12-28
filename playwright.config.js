import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: '*.spec.js',
  timeout: 90_000,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: 'http://localhost:8080',
    viewport: { width: 390, height: 760 },
    hasTouch: true,
    permissions: ['camera'],
    launchOptions: {
      executablePath: process.env.CHROME_PATH || undefined,
      args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
    },
  },
  webServer: {
    command: 'npx http-server -p 8080 -c-1 _site',
    url: 'http://localhost:8080',
    reuseExistingServer: !process.env.CI,
  },
});
