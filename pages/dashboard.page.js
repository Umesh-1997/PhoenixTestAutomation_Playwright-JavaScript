const { expect } = require('@playwright/test');

class DashboardPage {
  constructor(page) {
    this.page = page;
    this.createJobLink = page.getByRole('link', { name: 'Create Job', exact: true });
    this.dashboardLink = page.getByRole('link', { name: 'Dashboard', exact: true });
    this.jobSearchInput = page.getByPlaceholder('Search for a Job or IMEI', { exact: true });
    this.jobNumberHeader = page.getByRole('columnheader', { name: /^Job Number$/i });
    this.pendingForRepairButton = page.locator("xpath=(//button[@class='buttonToLink'])[2]");
    this.pendingForRepairHeading = page.getByText(/^\s*Pending for repair\s*$/i);
  }

  async expectCreateJobAvailable() {
    await expect(this.createJobLink).toBeVisible();
    await expect(this.createJobLink).toBeEnabled();
  }

  async openCreateJob() {
    await this.expectCreateJobAvailable();
    await this.createJobLink.click();
  }

  async openDashboard() {
    await expect(this.dashboardLink).toBeVisible();
    await expect(this.dashboardLink).toBeEnabled();
    await this.dashboardLink.click();
    await expect(this.page).toHaveURL(/\/dashboard(?:[/?#]|$)/);
  }

  async searchForJob(jobId) {
    if (!jobId) {
      throw new Error('A JOB_ID is required to search the dashboard.');
    }

    await expect(this.jobSearchInput).toBeVisible();
    await this.jobSearchInput.fill(jobId);
    await this.jobSearchInput.press('Enter');
  }

  async expectJobNumberDisplayed(jobId) {
    await this.expectCellValueForJob(jobId, this.jobNumberHeader, jobId);
  }

  async openPendingForRepair() {
    await expect(this.pendingForRepairButton).toBeVisible();
    await expect(this.pendingForRepairButton).toBeEnabled();
    await this.pendingForRepairButton.click();
    await expect(this.pendingForRepairHeading.first()).toBeVisible();
  }

  async expectActionStatusForJob(jobId, status) {
    const actionStatusHeader = this.page.getByRole('columnheader', {
      name: /^(Action Status|Action|Status)$/i,
    }).first();
    await this.expectCellValueForJob(jobId, actionStatusHeader, status);
  }

  async expectCellValueForJob(jobId, columnHeader, expectedValue) {
    await expect(columnHeader).toBeVisible();

    const columnIndex = await columnHeader.evaluate(header => {
      const ariaColumnIndex = header.getAttribute('aria-colindex');
      if (ariaColumnIndex !== null) {
        return Number(ariaColumnIndex) - 1;
      }

      if (typeof header.cellIndex === 'number' && header.cellIndex >= 0) {
        return header.cellIndex;
      }

      return Array.prototype.indexOf.call(header.parentElement.children, header);
    });

    const matchingRows = this.page.getByRole('row').filter({
      has: this.page.getByText(jobId, { exact: true }),
    });
    await expect(matchingRows).toHaveCount(1);

    const cell = matchingRows.first().locator('td, [role="cell"], [role="gridcell"]').nth(columnIndex);
    await expect(cell).toHaveText(expectedValue);
  }
}

module.exports = { DashboardPage };
