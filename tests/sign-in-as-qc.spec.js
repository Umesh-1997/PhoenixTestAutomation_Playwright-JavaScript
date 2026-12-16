const { expect, test } = require('@playwright/test');
const { QualityCheckPage } = require('../pages/quality-check.page');
const { SignInPage } = require('../pages/sign-in.page');
const { loadJobId } = require('../utils/job-id');
const { users } = require('../config/app-config');

test('sign in as QC and complete quality check for JOB_ID', { tag: '@sanity' }, async ({ page }) => {
  test.setTimeout(60_000);

  const jobId = loadJobId();
  const signInPage = new SignInPage(page);
  const qualityCheckPage = new QualityCheckPage(page);

  await signInPage.goto();
  await signInPage.signIn(users.qualityControl.username, users.qualityControl.password);
  await expect(page).toHaveURL(/\/qc\/dashboard(?:[/?#]|$)/);

  await qualityCheckPage.openQualityCheck();
  await qualityCheckPage.beginQcForJob(jobId);
  await qualityCheckPage.expectJobIdDisplayed(jobId);
  await qualityCheckPage.submitAndExpectSuccess();
  await qualityCheckPage.openDashboard();
});
