const { test } = require('@playwright/test');
const { EngineerRepairPage } = require('../pages/engineer-repair.page');
const { SignInPage } = require('../pages/sign-in.page');
const { loadJobId } = require('../utils/job-id');
const { users } = require('../config/app-config');

test('sign in as engineer and repair the submitted job', { tag: '@sanity' }, async ({ page }) => {
  test.setTimeout(60_000);

  const jobId = loadJobId();

  const signInPage = new SignInPage(page);
  const engineerRepairPage = new EngineerRepairPage(page);

  await signInPage.goto();
  await signInPage.signIn(users.engineer.username, users.engineer.password);
  await page.waitForURL(/\/engineer\/dashboard(?:[/?#]|$)/);

  await engineerRepairPage.openRepairJobs();
  await engineerRepairPage.beginRepairForJob(jobId);
  await engineerRepairPage.submitRepair();
});
