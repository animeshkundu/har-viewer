const port = Number(process.env.HAR_VIEWER_PORT ?? 4175)
const baseURL = `http://127.0.0.1:${port}/har-viewer/`

export default {
  testDir: './tests/acceptance',
  timeout: 30_000,
  reporter: [['list']],
  use: {
    baseURL,
    browserName: 'chromium',
    headless: true,
    viewport: { width: 1440, height: 1000 },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${port}`,
    url: baseURL,
    reuseExistingServer: false,
  },
}
