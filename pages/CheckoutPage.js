const { expect } = require('@playwright/test');
const { withStep } = require('../utils/logger');

const moneyToNumber = (value) => Number.parseFloat(value.replace('$', ''));

class CheckoutPage {
  constructor(page) {
    this.page = page;
    this.firstNameInput = page.getByRole('textbox', { name: 'First Name' });
    this.lastNameInput = page.getByRole('textbox', { name: 'Last Name' });
    this.postalCodeInput = page.getByRole('textbox', { name: 'Zip/Postal Code' });
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    this.summaryItems = page.locator('.cart_item');
    this.subtotal = page.locator('.summary_subtotal_label');
    this.tax = page.locator('.summary_tax_label');
    this.total = page.locator('.summary_total_label');
    this.confirmationHeading = page.getByRole('heading', { name: 'Thank you for your order!' });
    this.confirmationMessage = page.locator('.complete-text');
  }

  async enterFirstName(firstName) {
    await this.firstNameInput.fill(firstName);
  }

  async enterLastName(lastName) {
    await this.lastNameInput.fill(lastName);
  }

  async enterPostalCode(postalCode) {
    await this.postalCodeInput.fill(postalCode);
  }

  async clickContinue() {
    await this.continueButton.click();
  }

  async completeCheckout({ firstName, lastName, postalCode }) {
    await withStep(15, 'Entering checkout information', async () => {
      await this.enterFirstName(firstName);
      await this.enterLastName(lastName);
      await this.enterPostalCode(postalCode);
      await this.clickContinue();
    }, 'Checkout information entered.');
    await this.verifyOverviewPage();
  }

  async verifyOverviewPage() {
    await withStep(16, 'Opening Order Overview', async () => {
      await expect(this.page).toHaveURL(/checkout-step-two\.html/);
      await expect(this.subtotal).toBeVisible();
    }, 'Order Overview displayed.');
  }

  async getOrderSummary() {
    const products = await this.summaryItems.evaluateAll((items) => items.map((item) => ({
      name: item.querySelector('.inventory_item_name').textContent.trim(),
      price: Number.parseFloat(item.querySelector('.inventory_item_price').textContent.replace('$', ''))
    })));
    const subtotalText = await this.subtotal.textContent();
    const taxText = await this.tax.textContent();
    const totalText = await this.total.textContent();
    return {
      products,
      subtotal: moneyToNumber(subtotalText.replace('Item total: ', '')),
      tax: moneyToNumber(taxText.replace('Tax: ', '')),
      total: moneyToNumber(totalText.replace('Total: ', ''))
    };
  }

  async getOrderSubtotal() {
    return moneyToNumber((await this.subtotal.textContent()).replace('Item total: ', ''));
  }

  async getTax() {
    return moneyToNumber((await this.tax.textContent()).replace('Tax: ', ''));
  }

  async getTotal() {
    return moneyToNumber((await this.total.textContent()).replace('Total: ', ''));
  }

  async clickFinish() {
    await withStep(18, 'Completing order', () => this.finishButton.click(), 'Order completed successfully.');
  }

  async verifyOrderConfirmation() {
    await withStep(19, 'Verifying Order Confirmation', async () => {
      await expect(this.page).toHaveURL(/checkout-complete\.html/);
      await expect(this.confirmationHeading).toBeVisible();
      await expect(this.confirmationMessage).toContainText('Your order has been dispatched');
    }, 'Order confirmation verified.');
  }

  async getConfirmationText() {
    return `${await this.confirmationHeading.textContent()} ${await this.confirmationMessage.textContent()}`.trim();
  }
}

module.exports = { CheckoutPage };
