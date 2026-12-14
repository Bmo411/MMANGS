import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://localhost:8792",
    trace: "retain-on-failure",
    channel: "chromium",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
  ],
  webServer: {
    command: "npm start",
    url: "http://localhost:8792/health",
    reuseExistingServer: false,
    env: {
      PORT: "8792",
      DATA_DIR: "../test-results/ballots",
      NODE_ENV: "development",
      WEB_URL: "http://localhost:8792",
      VOTING_OPEN: "true",
    },
  },
});
