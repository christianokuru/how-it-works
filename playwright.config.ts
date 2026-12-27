import { defineConfig } from '@playwright/test'

const port = 4173

export default defineConfig({
  testDir: 'tests/e2e',
  // CHROME_PATH lets a machine use the Chrome it already has.
  use: { baseURL: `http://localhost:${port}`, launchOptions: { executablePath: process.env.CHROME_PATH || undefined } },
  // Tests run on the real static files, the same ones visitors get.
  webServer: { command: `pnpm generate && pnpm preview ${port}`, port, timeout: 240_000, reuseExistingServer: true },
  projects: [
    { name: 'small phone', use: { viewport: { width: 360, height: 654 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 } } },
    { name: 'laptop', use: { viewport: { width: 1280, height: 800 } } },
  ],
})
