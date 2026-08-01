import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/acceptance',
  timeout: 30_000,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4174/har-viewer/',
    browserName: 'chromium',
    headless: true,
    viewport: { width: 1440, height: 1000 },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4174',
    url: 'http://127.0.0.1:4174/har-viewer/',
    reuseExistingServer: false,
  },
})
