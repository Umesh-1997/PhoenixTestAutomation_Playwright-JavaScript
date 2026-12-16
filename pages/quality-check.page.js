const { expect } = require('@playwright/test');

class QualityCheckPage {
  constructor(page) {
    this.page = page;
    this.qualityCheckLink = page.getByRole('link', { name: 'Quality Check', exact: true });
    this.dashboardLink = page.getByRole('link', { name: 'Dashboard', exact: true });
    this.submitButton = page.getByRole('button', { name: 'Submit', exact: true });
  }

  async openQualityCheck() {
    await expect(this.qualityCheckLink).toBeVisible();
    await this.qualityCheckLink.click();
    await expect(this.page).toHaveURL(/\/qc\/quality-check(?:[/?#]|$)/);
  }

  async beginQcForJob(jobId) {
    const jobRow = this.page.getByRole('row').filter({
      has: this.page.getByText(jobId, { exact: true }),
    });
    await expect(jobRow).toHaveCount(1);
    await jobRow.getByRole('button', { name: 'Begin QC', exact: true }).click();
    await expect(this.page).toHaveURL(/\/qc\/quality-check-begin(?:[/?#]|$)/);
  }

  async expectJobIdDisplayed(jobId) {
    const jobIdText = this.page.getByText(jobId, { exact: true }).filter({ visible: true });
    await expect(jobIdText.first()).toBeVisible();
  }

  async submitAndExpectSuccess() {
    let dialogMessage;
    const dialogHandler = async dialog => {
      dialogMessage = dialog.message();
      await dialog.accept();
    };

    this.page.once('dialog', dialogHandler);
    try {
      await this.submitButton.click();
    } finally {
      this.page.off('dialog', dialogHandler);
    }

    if (dialogMessage !== undefined) {
      expect(dialogMessage).toBe('QC done successfully');
    } else {
      await expect(this.page.getByText('QC done successfully', { exact: true })).toBeVisible();
    }
  }

  async openDashboard() {
    await expect(this.dashboardLink).toBeVisible();
    await this.dashboardLink.click();
    await expect(this.page).toHaveURL(/\/qc\/dashboard(?:[/?#]|$)/);
  }
}

module.exports = { QualityCheckPage };
