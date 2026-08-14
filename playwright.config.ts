import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  outputDir: 'test-results',
  webServer: {
    command: 'npm run build && npm run start -- -p 3200',
    port: 3200,
    reuseExistingServer: false,
    timeout: 180_000,
  },
  use: {
    baseURL: 'http://127.0.0.1:3200',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Desktop Chrome'], isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } } },
    { name: 'mobile-wide', use: { ...devices['Desktop Chrome'], isMobile: true, hasTouch: true, viewport: { width: 430, height: 900 } } },
    { name: 'narrow', use: { ...devices['Desktop Chrome'], isMobile: true, hasTouch: true, viewport: { width: 320, height: 700 } } },
    { name: 'tablet', use: { ...devices['Desktop Chrome'], hasTouch: true, viewport: { width: 768, height: 1024 } } },
    { name: 'short', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 577 } } },
  ],
});
