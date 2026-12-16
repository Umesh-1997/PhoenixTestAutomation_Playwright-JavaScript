const { expect } = require('@playwright/test');
const { randomInt } = require('crypto');

class EngineerRepairPage {
  constructor(page) {
    this.page = page;
    this.repairJobLink = page.getByRole('link', { name: 'Repair Job', exact: true });
    this.problemDropdown = page.getByRole('combobox', { name: /Select Problem/ });
    this.problemListbox = page.getByRole('listbox', { name: /Select Problem/ }).filter({ visible: true }).last();
    this.remarksInput = page.getByPlaceholder('Remarks', { exact: true });
    this.addProblemButton = page.getByRole('button', { name: 'Add Problem', exact: true });
    this.submitButton = page.getByRole('button', { name: 'Submit', exact: true });
    this.successMessage = page.getByText('Job repaired successfully', { exact: true });
  }

  async openRepairJobs() {
    await expect(this.repairJobLink).toBeVisible();
    await expect(this.repairJobLink).toBeEnabled();
    await this.repairJobLink.click();
  }

  async beginRepairForJob(jobId) {
    const jobRows = this.page.getByRole('row').filter({
      has: this.page.getByText(jobId, { exact: true }),
    });
    await expect(jobRows).toHaveCount(1, { timeout: 30_000 });

    const beginRepairButton = jobRows.first().getByRole('button', { name: 'Begin Repair', exact: true });
    await expect(beginRepairButton).toBeVisible();
    await expect(beginRepairButton).toBeEnabled();
    await beginRepairButton.click();
    await expect(this.page).toHaveURL(/\/engineer\/repair-job-begin(?:[/?#]|$)/);
    await expect(this.page.locator('body')).toContainText(jobId);
  }

  async selectRandomProblem() {
    await expect(this.problemDropdown).toBeVisible();
    const tagName = await this.problemDropdown.evaluate(element => element.tagName.toLowerCase());

    if (tagName === 'select') {
      const options = this.problemDropdown.locator('option');
      const count = await options.count();
      const availableOptions = [];

      for (let index = 0; index < count; index += 1) {
        const option = options.nth(index);
        const value = await option.getAttribute('value');
        const disabled = await option.isDisabled();
        const label = (await option.innerText()).trim();
        if (!disabled && value && label) {
          availableOptions.push({ value, label });
        }
      }

      if (availableOptions.length === 0) {
        throw new Error('The Select Problem dropdown has no available options.');
      }

      const selectedOption = availableOptions[randomInt(availableOptions.length)];
      await this.problemDropdown.selectOption(selectedOption.value);
      await expect(this.problemDropdown).toHaveValue(selectedOption.value);
      return selectedOption.label;
    }

    await this.problemDropdown.click();
    await expect(this.problemDropdown).toHaveAttribute('aria-expanded', 'true');
    await expect(this.problemListbox).toBeVisible();

    const options = this.problemListbox.getByRole('option');
    const count = await options.count();
    const enabledIndexes = [];
    for (let index = 0; index < count; index += 1) {
      const option = options.nth(index);
      const ariaDisabled = await option.getAttribute('aria-disabled');
      if (ariaDisabled === null ? await option.isEnabled() : ariaDisabled !== 'true') {
        enabledIndexes.push(index);
      }
    }

    if (enabledIndexes.length === 0) {
      throw new Error('The Select Problem dropdown has no enabled options.');
    }

    const selectedOption = options.nth(enabledIndexes[randomInt(enabledIndexes.length)]);
    const selectedProblem = (await selectedOption.innerText()).trim();
    await selectedOption.click();
    await expect(this.problemDropdown).toContainText(selectedProblem);
    return selectedProblem;
  }

  async submitRepair() {
    const selectedProblem = await this.selectRandomProblem();
    await this.remarksInput.fill(selectedProblem);
    await expect(this.remarksInput).toHaveValue(selectedProblem);
    await expect(this.addProblemButton).toBeEnabled();
    await this.addProblemButton.click();
    await expect(this.submitButton).toBeEnabled();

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
      await this.submitButton.click();
      if (dialogMessage !== undefined) {
        expect(dialogMessage).toBe('Job repaired successfully');
      } else if (await successPopupPromise) {
        await expect(this.successMessage).toBeVisible();
      } else {
        throw new Error('The repair confirmation popup did not display "Job repaired successfully".');
      }
    } finally {
      this.page.off('dialog', handleDialog);
    }
  }
}

module.exports = { EngineerRepairPage };
