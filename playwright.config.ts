import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:4381/signal/";
export default defineConfig({
  testDir: "e2e",
  webServer: { command: "python3 e2e/serve.py", url: baseURL },
  use: {
    baseURL,
    channel:
      process.env.CHROME ??
      (process.platform === "darwin" ? "chrome" : undefined),
  },
  projects: [
    [1440, 900],
    [1280, 800],
    [375, 812],
  ].map(([width, height]) => ({
    name: width + "x" + height,
    use: {
      viewport: { width, height },
      isMobile: width === 375,
      hasTouch: width === 375,
    },
  })),
});
