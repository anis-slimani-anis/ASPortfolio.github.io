import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173/peopulse-releve/',
    locale: 'fr-FR',
    viewport: { width: 1440, height: 1024 },
  },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173/peopulse-releve/',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
