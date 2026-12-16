const { expect } = require('@playwright/test');

class ReadyForDeliveryPage {
  constructor(page) {
    this.page = page;
    this.readyForDeliveryLink = page.getByRole('link', { name: 'Ready for delivery', exact: true });
  }

  async open() {
    await expect(this.readyForDeliveryLink).toBeVisible();
    await expect(this.readyForDeliveryLink).toBeEnabled();
    await this.readyForDeliveryLink.click();
    await expect(this.page).toHaveURL(/\/frontdesk\/ready-for-delivery(?:[/?#]|$)/);
  }

  async closeJob(jobId) {
    if (!jobId) {
      throw new Error('A JOB_ID is required to close a delivery.');
    }

    const jobRow = this.page.getByRole('row').filter({
      has: this.page.getByText(jobId, { exact: true }),
    });
    await expect(jobRow).toHaveCount(1, { timeout: 30_000 });

    const closeButton = jobRow.first().getByRole('button', { name: 'Close', exact: true });
    await expect(closeButton).toBeVisible();
    await expect(closeButton).toBeEnabled();

    let dialogMessage;
    const handleDialog = async dialog => {
      dialogMessage = dialog.message();
      await dialog.accept();
    };

    const successPopup = this.page.getByText('Job delivered successfully', { exact: true });
    const successPopupPromise = successPopup.waitFor({
      state: 'visible',
      timeout: 10_000,
    }).then(() => true).catch(error => {
      if (error.name === 'TimeoutError') {
        return false;
      }
      throw error;
    });

    this.page.on('dialog', handleDialog);
    try {
      await closeButton.click();

      if (dialogMessage !== undefined) {
        expect(dialogMessage).toBe('Job delivered successfully');
      } else if (await successPopupPromise) {
        await expect(successPopup).toBeVisible();
      } else {
        throw new Error('The delivery confirmation popup did not display "Job delivered successfully".');
      }
    } finally {
      this.page.off('dialog', handleDialog);
    }
  }
}

module.exports = { ReadyForDeliveryPage };
