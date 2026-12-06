import { defineConfig, devices } from "@playwright/test";

/**
 * e2e sur le build statique (out/), servi comme sur GitHub Pages par e2e/serveur.mjs.
 * Prérequis : `npm run build` avec le même NEXT_PUBLIC_BASE_PATH que les tests.
 * Dans les tests, naviguer avec des chemins relatifs (« enfants/etagere/ », sans « / » initial)
 * pour garder le basePath contenu dans baseURL.
 */
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
const port = Number(process.env.E2E_PORT ?? 4320);
const origine = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  outputDir: "test-results",
  use: {
    baseURL: `${origine}${basePath}/`,
    trace: "off",
    locale: "fr-FR",
    timezoneId: "Africa/Casablanca",
  },
  projects: [
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: "node e2e/serveur.mjs",
    url: `${origine}${basePath}/`,
    env: { PORT: String(port), NEXT_PUBLIC_BASE_PATH: basePath },
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
