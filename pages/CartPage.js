const { expect } = require('@playwright/test');
const { withStep } = require('../utils/logger');

class CartPage {
  constructor(page) {
    this.page = page;
    this.cartList = page.locator('.cart_list');
    this.cartItems = page.locator('.cart_item');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  async verifyCartPage() {
    await expect(this.page).toHaveURL(/cart\.html/);
    await expect(this.cartList).toBeVisible();
  }

  async getCartProductNames() {
    return this.cartItems.locator('.inventory_item_name').allTextContents();
  }

  async verifySelectedProducts(expectedProductNames) {
    await withStep(13, 'Verifying selected products', async () => {
      await this.verifyCartPage();
      await expect(this.cartItems).toHaveCount(expectedProductNames.length);
      const actualNames = await this.getCartProductNames();
      expect(actualNames).toEqual(expect.arrayContaining(expectedProductNames));
    }, 'Both products verified successfully.');
  }

  async clickCheckout() {
    await withStep(14, 'Opening Checkout', () => this.checkoutButton.click(), 'Checkout page opened.');
  }
}

module.exports = { CartPage };
