const { defineConfig } = require('@playwright/test');
const { baseURL } = require('./config/app-config');

const chromiumUse = {
  browserName: 'chromium',
  viewport: null,
  launchOptions: { args: ['--start-maximized'] },
};

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['allure-playwright', { resultsDir: 'allure-results' }],
  ],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'fd',
      testMatch: '**/sign-in-as-fd.spec.js',
      use: chromiumUse,
    },
    {
      name: 'sup',
      testMatch: '**/sign-in-as-sup.spec.js',
      dependencies: ['fd'],
      use: chromiumUse,
    },
    {
      name: 'eng',
      testMatch: '**/sign-in-as-eng.spec.js',
      dependencies: ['sup'],
      use: chromiumUse,
    },
    {
      name: 'qc',
      testMatch: '**/sign-in-as-qc.spec.js',
      dependencies: ['eng'],
      use: chromiumUse,
    },
    {
      name: 'fd-close',
      testMatch: '**/FD-to-Close-Ticket.spec.js',
      dependencies: ['qc'],
      use: chromiumUse,
    },
  ],
  outputDir: 'test-results/',
});
