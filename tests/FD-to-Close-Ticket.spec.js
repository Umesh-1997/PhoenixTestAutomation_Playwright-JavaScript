const { test } = require('@playwright/test');
const { ReadyForDeliveryPage } = require('../pages/ready-for-delivery.page');
const { SignInPage } = require('../pages/sign-in.page');
const { loadJobId } = require('../utils/job-id');
const { users } = require('../config/app-config');

test('sign in as front desk and close the ready-for-delivery JOB_ID', { tag: '@sanity' }, async ({ page }) => {
  test.setTimeout(60_000);

  const jobId = loadJobId();
  const signInPage = new SignInPage(page);
  const readyForDeliveryPage = new ReadyForDeliveryPage(page);

  await signInPage.goto();
  await signInPage.signIn(users.frontDesk.username, users.frontDesk.password);
  await readyForDeliveryPage.open();
  await readyForDeliveryPage.closeJob(jobId);
});
