const fs = require('fs');
const path = require('path');
const { chromium, defineConfig, devices } = require('@playwright/test');

const systemChromeCandidates = [
  process.env.PLAYWRIGHT_CHROME_EXECUTABLE,
  process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  process.env['PROGRAMFILES(X86)'] && path.join(process.env['PROGRAMFILES(X86)'], 'Google', 'Chrome', 'Application', 'chrome.exe'),
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe')
].filter(Boolean);
const systemChromePath = systemChromeCandidates.find((candidate) => fs.existsSync(candidate));
const useSystemChrome = !fs.existsSync(chromium.executablePath()) && Boolean(systemChromePath);
const browserLaunchOptions = useSystemChrome
  ? { launchOptions: { executablePath: systemChromePath }, video: 'off' }
  : {};

if (useSystemChrome) {
  console.warn('Playwright Chromium is unavailable; using system Chrome without video recording.');
}

module.exports = defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: {
    timeout: 10_000
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }]
  ],
  use: {
    baseURL: 'https://www.saucedemo.com',
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
    video: 'retain-on-failure',
    ...browserLaunchOptions
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ]
});
