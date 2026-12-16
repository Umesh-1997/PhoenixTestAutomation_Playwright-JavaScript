const { test } = require('@playwright/test');
const { SignInPage } = require('../pages/sign-in.page');
const { DashboardPage } = require('../pages/dashboard.page');
const { CreateJobPage } = require('../pages/create-job.page');
const { saveJobId } = require('../utils/job-id');
const { users } = require('../config/app-config');

test.describe.configure({ mode: 'serial' });

let submittedJobId;

test('sign in, complete and submit the Create Job form', { tag: '@sanity' }, async ({ page }) => {
  test.setTimeout(60_000);

  const signInPage = new SignInPage(page);
  const dashboardPage = new DashboardPage(page);
  const createJobPage = new CreateJobPage(page);

  await signInPage.goto();
  await signInPage.signIn(users.frontDesk.username, users.frontDesk.password);
  await dashboardPage.openCreateJob();
  await createJobPage.fillDeviceDetails();
  await createJobPage.fillProblemDetails('Front camera not working');
  await createJobPage.fillCustomerDetails();
  submittedJobId = await createJobPage.submitAndCaptureJobId();
  globalThis.JOB_ID = submittedJobId;
  saveJobId(submittedJobId);
  console.log(`Captured JOB_ID: ${globalThis.JOB_ID}`);
});

test('search submitted JOB_ID and verify the Job Number', { tag: '@sanity' }, async ({ page }) => {
  test.setTimeout(60_000);

  if (!submittedJobId) {
    throw new Error('The Create Job test must capture a JOB_ID before dashboard verification.');
  }

  const signInPage = new SignInPage(page);
  const dashboardPage = new DashboardPage(page);

  await signInPage.goto();
  await signInPage.signIn(users.frontDesk.username, users.frontDesk.password);
  await dashboardPage.openDashboard();
  await dashboardPage.searchForJob(submittedJobId);
  await dashboardPage.expectJobNumberDisplayed(submittedJobId);
});
