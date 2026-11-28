import { defineConfig, devices } from "@playwright/test";
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());
if (process.env.HUDDLE_RUN_HOSTED_TESTS !== "true") throw new Error("Set HUDDLE_RUN_HOSTED_TESTS=true only with authorization for disposable hosted Huddle test data.");
const preview=process.env.HUDDLE_PREVIEW_ORIGIN;
if(preview && preview!=="https://huddle-phase1-git-feature-searchable-060cc4-aujawanes-projects.vercel.app") throw new Error("Unexpected Preview target.");
export default defineConfig({
  testDir: "./tests/hosted", workers: 1, fullyParallel: false, retries: 0, timeout: 180000, expect: { timeout: 20000 },
  outputDir: "test-results-hosted", reporter: preview?[["line"]]:[["list"], ["json", { outputFile: "test-results-hosted/report.json" }]],
  use: { ...devices["Desktop Chrome"], baseURL: preview??"http://127.0.0.1:3200", actionTimeout:20000, navigationTimeout:30000, trace: "off", video: "off", screenshot: "off" },
  webServer: preview?undefined:{ command: "npm run build && npm run start -- --hostname 127.0.0.1 --port 3200", url: "http://127.0.0.1:3200", timeout: 120000, reuseExistingServer: false,
    env: { HUDDLE_DEMO_MODE: "false", HUDDLE_ENABLE_REMOTE_WRITES: "true", HUDDLE_SITE_URL: "http://127.0.0.1:3200" } },
});
