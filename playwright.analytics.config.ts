import { defineConfig } from "@playwright/test";

/**
 * Analytics browser tests (no Supabase required). The app is built with a
 * synthetic key and a non-routable PostHog host that every test intercepts.
 * Run: pnpm test:analytics:e2e
 */
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined;

export default defineConfig({
  testDir: "./e2e/analytics",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: true,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3311",
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: "off",
    screenshot: "off",
    video: "off",
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        viewport: { width: 1280, height: 900 },
        // posthog-js drops bot traffic (HeadlessChrome UA, navigator.webdriver)
        // exactly as in production, so the tests present an ordinary browser
        // instead of relaxing the SDK configuration.
        userAgent:
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
        // Full Chromium in new headless mode. The default headless shell
        // reports a "HeadlessChrome" client-hint brand, which posthog-js's
        // production bot filter rightly drops.
        ...(executablePath ? {} : { channel: "chromium" }),
        launchOptions: { executablePath, args: ["--disable-blink-features=AutomationControlled"] },
      },
    },
  ],
  webServer: {
    command: "node scripts/analytics/e2e-server.mjs",
    url: "http://127.0.0.1:3311/api/health",
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
