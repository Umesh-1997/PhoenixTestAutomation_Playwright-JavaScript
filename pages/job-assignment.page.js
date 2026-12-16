const { expect } = require('@playwright/test');

class JobAssignmentPage {
  constructor(page) {
    this.page = page;
    this.jobAssignmentLink = page.getByRole('link', { name: 'Job Assignment', exact: true });
    this.engineerColumnHeader = page.getByRole('columnheader', { name: 'Engineer', exact: true });
    this.successMessage = page.getByText('Job assigned successfully', { exact: true });
  }

  async open() {
    await expect(this.jobAssignmentLink).toBeVisible();
    await expect(this.jobAssignmentLink).toBeEnabled();
    await this.jobAssignmentLink.click();
    await expect(this.engineerColumnHeader).toBeVisible({ timeout: 30_000 });
  }

  async findJobRow(jobId) {
    if (!jobId) {
      throw new Error('A JOB_ID is required to find a job assignment.');
    }

    const jobRows = this.page.getByRole('row').filter({
      has: this.page.getByText(jobId, { exact: true }),
    });
    await expect(jobRows).toHaveCount(1, { timeout: 30_000 });
    return jobRows.first();
  }

  async assignJobToEngineer(jobId, engineerName) {
    const jobRow = await this.findJobRow(jobId);

    const engineerDropdown = jobRow.getByRole('combobox', { name: 'Select Engineer', exact: true });
    if (await engineerDropdown.isVisible()) {
      const dropdownTag = await engineerDropdown.evaluate(element => element.tagName.toLowerCase());
      if (dropdownTag === 'select') {
        const selectedValue = await engineerDropdown.selectOption({ label: engineerName });
        await expect(engineerDropdown).toHaveValue(selectedValue);
      } else {
        await engineerDropdown.click();
        const engineerOption = this.page.getByRole('option', { name: engineerName, exact: true });
        await expect(engineerOption).toBeVisible();
        await engineerOption.click();
      }
    }
    await expect(jobRow).toContainText(engineerName);

    const assignButton = jobRow.getByRole('button', { name: 'Assign', exact: true });
    await expect(assignButton).toBeEnabled();

    let dialogMessage;
    const handleDialog = async dialog => {
      dialogMessage = dialog.message();
      await dialog.accept();
    };

    const successPopupPromise = this.successMessage.waitFor({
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
      await assignButton.click();

      if (dialogMessage !== undefined) {
        expect(dialogMessage).toBe('Job assigned successfully');
      } else if (await successPopupPromise) {
        await expect(this.successMessage).toBeVisible();
      } else {
        throw new Error('The assignment confirmation popup did not display "Job assigned successfully".');
      }
    } finally {
      this.page.off('dialog', handleDialog);
    }
  }
}

module.exports = { JobAssignmentPage };
