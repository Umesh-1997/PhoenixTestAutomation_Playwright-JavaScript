const { test } = require('@playwright/test');
const { DashboardPage } = require('../pages/dashboard.page');
const { JobAssignmentPage } = require('../pages/job-assignment.page');
const { SignInPage } = require('../pages/sign-in.page');
const { loadJobId } = require('../utils/job-id');
const { users } = require('../config/app-config');

test('sign in as supervisor, assign previous job, and verify pending repair status', { tag: '@sanity' }, async ({ page }) => {
  test.setTimeout(90_000);

  const jobId = loadJobId();

  const signInPage = new SignInPage(page);
  const jobAssignmentPage = new JobAssignmentPage(page);
  const dashboardPage = new DashboardPage(page);

  await signInPage.goto();
  await signInPage.signIn(users.supervisor.username, users.supervisor.password);
  await jobAssignmentPage.open();
  await jobAssignmentPage.assignJobToEngineer(jobId, 'Markzuk');
  await dashboardPage.openDashboard();
  await dashboardPage.openPendingForRepair();
  await dashboardPage.expectActionStatusForJob(jobId, 'Pending For Repair');
});
