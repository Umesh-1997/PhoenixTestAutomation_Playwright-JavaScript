const { randomInt } = require('crypto');
const { faker } = require('@faker-js/faker');
const { expect } = require('@playwright/test');

function shuffle(values) {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(index + 1);
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function extractJobId(message) {
  const match = message.match(/\bJOB_(\d+)\b|\bJOB_ID\b\s*[:#-]?\s*(\d+)\b/i);
  return match ? `JOB_${match[1] || match[2]}` : null;
}

class CreateJobPage {
  constructor(page) {
    this.page = page;
    this.oemDropdown = page.getByRole('combobox', { name: /OEM/ });
    this.oemListbox = page.getByRole('listbox', { name: /OEM/ }).filter({ visible: true }).last();
    this.productNameDropdown = page.getByRole('combobox', { name: /Product Name/ });
    this.productNameListbox = page.getByRole('listbox', { name: /Product Name/ }).filter({ visible: true }).last();
    this.modelNameDropdown = page.getByRole('combobox', { name: /Model Name/ });
    this.modelNameListbox = page.getByRole('listbox', { name: /Model Name/ }).filter({ visible: true }).last();
    this.imeiInput = page.getByRole('textbox', { name: /IMEI Number 1/ });
    this.purchaseDateInput = page.getByRole('textbox', { name: /Date of purchase/ });
    this.warrantyStatusDropdown = page.getByRole('combobox', { name: /Warranty Status/ });
    this.warrantyStatusListbox = page.getByRole('listbox', { name: /Warranty Status/ }).filter({ visible: true }).last();
    this.platformInput = page.getByRole('textbox', { name: /Platform/ });
    this.problemDropdown = page.getByRole('combobox', { name: /Select Problem/ });
    this.problemListbox = page.getByRole('listbox', { name: /Select Problem/ }).filter({ visible: true }).last();
    this.remarksInput = page.getByRole('textbox', { name: /Remarks/ });
    this.firstNameInput = page.getByRole('textbox', { name: /First Name/ });
    this.lastNameInput = page.getByRole('textbox', { name: /Last Name/ });
    this.contactNumberInput = page.getByRole('textbox', { name: /^Contact No\./ });
    this.emailInput = page.getByRole('textbox', { name: /^Email Id\./ });
    this.flatSocietyInput = page.getByRole('textbox', { name: /Flat\/Society No\./ });
    this.apartmentNameInput = page.getByRole('textbox', { name: /Apartment Name/ });
    this.landmarkInput = page.getByRole('combobox', { name: /Landmark/ });
    this.streetNameInput = page.getByRole('textbox', { name: /Street Name/ });
    this.areaInput = page.getByRole('textbox', { name: /Area/ });
    this.stateInput = page.getByRole('combobox', { name: /State/ });
    this.stateListbox = page.getByRole('listbox', { name: /State/ }).filter({ visible: true }).last();
    this.pincodeInput = page.getByRole('textbox', { name: /Pincode/ });
    this.submitButton = page.getByRole('button', { name: 'Submit', exact: true });
  }

  async openDropdown(dropdown, listbox) {
    await dropdown.evaluate(element => element.click());
    await expect(dropdown).toHaveAttribute('aria-expanded', 'true');
    await expect(listbox).toBeVisible();
    const options = listbox.getByRole('option');
    await expect(options.first()).toBeVisible();
    return options;
  }

  async selectOption(dropdown, option) {
    const optionName = (await option.innerText()).trim();
    await option.evaluate(element => element.click());
    await expect(dropdown).toContainText(optionName);
    return optionName;
  }

  async selectOptionByName(dropdown, listbox, optionName) {
    await this.openDropdown(dropdown, listbox);
    const option = listbox.getByRole('option', { name: optionName, exact: true });
    await expect(option).toBeVisible();
    return this.selectOption(dropdown, option);
  }

  async getEnabledOptionNames(options) {
    const optionNames = [];
    const count = await options.count();

    for (let index = 0; index < count; index += 1) {
      const option = options.nth(index);
      const ariaDisabled = await option.getAttribute('aria-disabled');
      if (ariaDisabled === null ? await option.isEnabled() : ariaDisabled !== 'true') {
        optionNames.push((await option.innerText()).trim());
      }
    }

    return optionNames;
  }

  async listAvailableOptionNames(dropdown, listbox, { required = false } = {}) {
    await dropdown.evaluate(element => element.click());
    if (required) {
      await expect(dropdown).toHaveAttribute('aria-expanded', 'true');
    } else if ((await dropdown.getAttribute('aria-expanded')) !== 'true') {
      return [];
    }

    await expect(listbox).toBeVisible();
    const options = listbox.getByRole('option');
    try {
      await options.first().waitFor({ state: 'visible', timeout: 3000 });
    } catch (error) {
      if (error.name !== 'TimeoutError') {
        throw error;
      }

      await this.page.keyboard.press('Escape');
      return [];
    }

    const names = await this.getEnabledOptionNames(options);
    await this.page.keyboard.press('Escape');
    return names;
  }

  async selectRandomOption(dropdown, listbox) {
    const options = await this.openDropdown(dropdown, listbox);
    const enabledIndexes = [];
    const count = await options.count();

    for (let index = 0; index < count; index += 1) {
      const option = options.nth(index);
      const ariaDisabled = await option.getAttribute('aria-disabled');
      if (ariaDisabled === null ? await option.isEnabled() : ariaDisabled !== 'true') {
        enabledIndexes.push(index);
      }
    }

    if (enabledIndexes.length === 0) {
      throw new Error('The requested dropdown has no enabled options.');
    }

    const selectedIndex = enabledIndexes[randomInt(enabledIndexes.length)];
    return this.selectOption(dropdown, options.nth(selectedIndex));
  }

  async selectRandomAutocompleteOption(input, listbox) {
    await input.evaluate(element => element.click());
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(listbox).toBeVisible();

    const options = listbox.getByRole('option');
    await expect(options.first()).toBeVisible();
    const enabledIndexes = [];
    const count = await options.count();
    for (let index = 0; index < count; index += 1) {
      const option = options.nth(index);
      const ariaDisabled = await option.getAttribute('aria-disabled');
      if (ariaDisabled === null ? await option.isEnabled() : ariaDisabled !== 'true') {
        enabledIndexes.push(index);
      }
    }

    if (enabledIndexes.length === 0) {
      throw new Error('The requested autocomplete has no enabled options.');
    }

    const selectedOption = options.nth(enabledIndexes[randomInt(enabledIndexes.length)]);
    const selectedName = (await selectedOption.innerText()).trim();
    await selectedOption.evaluate(element => element.click());
    await expect(input).toHaveValue(selectedName);
    return selectedName;
  }

  async selectRandomDeviceCombination() {
    const oemNames = shuffle(
      await this.listAvailableOptionNames(this.oemDropdown, this.oemListbox, { required: true }),
    );
    if (oemNames.length === 0) {
      throw new Error('No enabled OEM options are available.');
    }

    for (const oem of oemNames) {
      await this.selectOptionByName(this.oemDropdown, this.oemListbox, oem);
      const productNames = shuffle(
        await this.listAvailableOptionNames(this.productNameDropdown, this.productNameListbox),
      );

      for (const productName of productNames) {
        await this.selectOptionByName(this.productNameDropdown, this.productNameListbox, productName);
        const modelNames = await this.listAvailableOptionNames(this.modelNameDropdown, this.modelNameListbox);
        if (modelNames.length === 0) {
          continue;
        }

        const modelName = await this.selectRandomOption(this.modelNameDropdown, this.modelNameListbox);
        return { oem, productName, modelName };
      }
    }

    throw new Error('No available OEM and product combination has a model to select.');
  }

  async fillDeviceDetails() {
    const selection = await this.selectRandomDeviceCombination();

    const imeiNumber = String(randomInt(10 ** 13, 10 ** 14));
    await this.imeiInput.fill(imeiNumber);
    await expect(this.imeiInput).toHaveValue(imeiNumber);

    const today = new Date();
    const purchaseDay = randomInt(1, 6);
    const purchaseDate = new Date(today.getFullYear(), today.getMonth() - 1, purchaseDay);
    const formattedPurchaseDate = [
      String(purchaseDate.getDate()).padStart(2, '0'),
      String(purchaseDate.getMonth() + 1).padStart(2, '0'),
      purchaseDate.getFullYear(),
    ].join('/');

    await this.purchaseDateInput.fill(formattedPurchaseDate);
    await expect(this.purchaseDateInput).toHaveValue(formattedPurchaseDate);
    const warrantyStatus = await this.selectRandomOption(
      this.warrantyStatusDropdown,
      this.warrantyStatusListbox,
    );

    await expect(this.platformInput).toHaveValue('Front Desk');
    await expect(this.platformInput).not.toBeEditable();

    return { ...selection, imeiNumber, purchaseDate: formattedPurchaseDate, warrantyStatus };
  }

  async fillProblemDetails(problemName) {
    const problem = await this.selectOptionByName(
      this.problemDropdown,
      this.problemListbox,
      problemName,
    );
    const remarks = faker.helpers.arrayElement([
      'The screen is cracked and does not respond to touch.',
      'The battery drains quickly and will not hold a charge.',
      'The phone does not power on.',
      'The charging port is loose and does not charge reliably.',
    ]);

    await this.remarksInput.fill(remarks);
    await expect(this.remarksInput).toHaveValue(remarks);
    return { problem, remarks };
  }

  async fillCustomerDetails() {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const contactNumber = `${faker.helpers.arrayElement(['6', '7', '8', '9'])}${faker.string.numeric({ length: 9 })}`;
    const email = faker.internet.email({ firstName, lastName });

    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.contactNumberInput.fill(contactNumber);
    await this.emailInput.fill(email);
    await this.flatSocietyInput.fill('Pune');
    await this.apartmentNameInput.fill('Playwright Building');
    await this.landmarkInput.fill('Near SeaShore');
    await this.streetNameInput.fill('Wakad');
    await this.areaInput.fill('Mumbai');
    const state = await this.selectRandomAutocompleteOption(this.stateInput, this.stateListbox);
    await this.pincodeInput.fill('400068');

    await expect(this.firstNameInput).toHaveValue(firstName);
    await expect(this.lastNameInput).toHaveValue(lastName);
    await expect(this.contactNumberInput).toHaveValue(contactNumber);
    await expect(this.emailInput).toHaveValue(email);
    await expect(this.flatSocietyInput).toHaveValue('Pune');
    await expect(this.apartmentNameInput).toHaveValue('Playwright Building');
    await expect(this.landmarkInput).toHaveValue('Near SeaShore');
    await expect(this.streetNameInput).toHaveValue('Wakad');
    await expect(this.areaInput).toHaveValue('Mumbai');
    await expect(this.pincodeInput).toHaveValue('400068');

    return { firstName, lastName, contactNumber, email, state };
  }

  async submitAndCaptureJobId() {
    await expect(this.submitButton).toBeVisible();
    await expect(this.submitButton).toBeEnabled();

    const confirmationTextPromise = this.page.waitForFunction(
      () => {
        const match = document.body.innerText.match(/\bJOB_\d+\b|\bJOB_ID\b\s*[:#-]?\s*\d+/i);
        return match ? match[0] : null;
      },
      null,
      { timeout: 15000, polling: 50 },
    ).then(handle => handle.jsonValue()).catch(error => {
      if (error.name === 'TimeoutError') {
        return null;
      }
      throw error;
    });

    let jobId = null;
    let unexpectedDialogMessage = null;
    const handleDialog = async dialog => {
      const message = dialog.message();
      await dialog.accept();
      jobId = extractJobId(message);
      if (!jobId) {
        unexpectedDialogMessage = message;
      }
    };

    this.page.on('dialog', handleDialog);
    try {
      await this.submitButton.click();
      if (unexpectedDialogMessage) {
        throw new Error(`Unexpected submission dialog: ${unexpectedDialogMessage}`);
      }

      if (!jobId) {
        const confirmationMessage = await confirmationTextPromise;
        if (!confirmationMessage) {
          throw new Error('The submission confirmation did not display a JOB_ID.');
        }

        jobId = extractJobId(confirmationMessage);
        if (!jobId) {
          throw new Error(`Submission confirmation did not contain a JOB_###### ID: ${confirmationMessage}`);
        }

        const okButton = this.page.getByRole('button', { name: 'OK', exact: true });
        if (await okButton.isVisible()) {
          await okButton.click();
        }
      }
    } finally {
      this.page.off('dialog', handleDialog);
    }

    if (!jobId) {
      throw new Error('The submission confirmation did not provide a JOB_ID.');
    }

    return jobId;
  }
}

module.exports = { CreateJobPage };
