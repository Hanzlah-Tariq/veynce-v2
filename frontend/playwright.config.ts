import { defineConfig } from "@playwright/test";

const url = "http://localhost:5173";

export default defineConfig({
  testDir: "src",
  testMatch: "**/*.e2e.ts",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: url },
  // Uses the app that `docker compose up` started, if it is running.
  webServer: { command: "pnpm dev", url, reuseExistingServer: true },
});
