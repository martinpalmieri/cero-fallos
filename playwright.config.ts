import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  // The analytics browser suite has its own build and config (pnpm test:analytics:e2e).
  testIgnore: ["analytics/**"],
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: true,
  timeout: 120_000,
  expect: { timeout: 10_000 },
  reporter: "./e2e/safe-reporter.ts",
  use: {
    baseURL: "https://127.0.0.1:3443",
    ignoreHTTPSErrors: true, // Ephemeral local self-signed certificate only.
    actionTimeout: 8_000,
    navigationTimeout: 15_000,
    trace: "off",
    screenshot: "off",
    video: "off",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: { browserName: "chromium", viewport: { width: 1280, height: 900 } },
    },
    {
      name: "mobile-320",
      use: {
        browserName: "chromium",
        viewport: { width: 320, height: 740 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "mobile-430-webkit",
      use: {
        browserName: "webkit",
        viewport: { width: 430, height: 932 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: "node scripts/acceptance/https-server.mjs",
    ignoreHTTPSErrors: true,
    url: "https://127.0.0.1:3443/api/health",
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
