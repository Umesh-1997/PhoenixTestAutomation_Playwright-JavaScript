const { expect } = require('@playwright/test');
const { signInURL } = require('../config/app-config');

class SignInPage {
  constructor(page) {
    this.page = page;
    this.usernameInput = page.getByRole('textbox', { name: 'Username' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.signInButton = page.getByRole('button', { name: 'Sign in' });
    this.passwordChangeTitle = page.getByText('Change your password', { exact: true });
    this.passwordChangeOkButton = page.getByRole('button', { name: 'OK', exact: true });
  }

  async goto() {
    await this.page.goto(signInURL);
  }

  async signIn(username, password) {
    const unexpectedDialogs = [];
    const handleDialog = async dialog => {
      if (/change your password/i.test(dialog.message())) {
        await dialog.accept();
      } else {
        unexpectedDialogs.push(dialog.message());
        await dialog.dismiss();
      }
    };

    this.page.on('dialog', handleDialog);
    try {
      await this.usernameInput.fill(username);
      await this.passwordInput.fill(password);
      await this.signInButton.click();

      let passwordChangePromptVisible = false;
      try {
        await this.passwordChangeOkButton.waitFor({ state: 'visible', timeout: 1500 });
        passwordChangePromptVisible = true;
      } catch (error) {
        if (error.name !== 'TimeoutError') {
          throw error;
        }
      }

      if (passwordChangePromptVisible) {
        await expect(this.passwordChangeTitle).toBeVisible();
        await this.passwordChangeOkButton.click();
      }
    } finally {
      this.page.off('dialog', handleDialog);
    }

    if (unexpectedDialogs.length > 0) {
      throw new Error(`Unexpected browser dialog: ${unexpectedDialogs.join('; ')}`);
    }
  }
}

module.exports = { SignInPage };
