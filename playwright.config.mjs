import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.mjs",
  workers: 2,
  fullyParallel: true,
  timeout: 50000,
  use: {
    actionTimeout: 4000,
    baseURL: process.env.GAME_URL || "http://127.0.0.1:4193/",
    channel: process.env.TEST_BROWSER || "msedge",
    viewport: { width: 1366, height: 768 },
  },
  webServer: process.env.GAME_URL
    ? undefined
    : {
        command:
          "npm run build && npm run preview -- --host 127.0.0.1 --port 4193 --strictPort",
        url: "http://127.0.0.1:4193",
        reuseExistingServer: false,
      },
});
