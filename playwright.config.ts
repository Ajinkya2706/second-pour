import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  use: {
    baseURL: "http://127.0.0.1:5188",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 960 } } },
    { name: "mobile", use: { viewport: { width: 360, height: 800 } } },
  ],
  webServer: {
    command: "npm run dev -- --port 5188 --host 127.0.0.1 --strictPort",
    url: "http://127.0.0.1:5188",
    reuseExistingServer: true,
  },
});
