const { withStep } = require('../utils/logger');

class LoginPage {
  constructor(page) {
    this.page = page;
    this.usernameInput = page.getByRole('textbox', { name: 'Username' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
  }

  async navigate() {
    await withStep(1, 'Launching SauceDemo application', () => this.page.goto('/'), 'Application launched successfully.');
  }

  async enterUsername(username) {
    await withStep(2, 'Entering username', () => this.usernameInput.fill(username), `Username entered: ${username}`);
  }

  async enterPassword(password) {
    await withStep(3, 'Entering password', () => this.passwordInput.fill(password), 'Password entered successfully.');
  }

  async clickLogin() {
    await withStep(4, 'Clicking Login', () => this.loginButton.click(), 'Login successful.');
  }

  async login(username, password) {
    await this.navigate();
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }
}

module.exports = { LoginPage };
