const { expect } = require('@playwright/test');
const { withStep, logStep } = require('../utils/logger');

class InventoryPage {
  constructor(page) {
    this.page = page;
    this.inventoryContainer = page.locator('.inventory_list');
    this.productCards = page.locator('.inventory_item');
    this.productNames = page.locator('.inventory_item_name');
    this.productPrices = page.locator('.inventory_item_price');
    this.sortDropdown = page.getByRole('combobox');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.cartLink = page.locator('.shopping_cart_link');
  }

  async verifyInventoryPage() {
    await withStep(5, 'Verifying Inventory page', async () => {
      await expect(this.page).toHaveURL(/inventory\.html/);
      await expect(this.inventoryContainer).toBeVisible();
    }, 'Inventory page displayed successfully.');
  }

  async sortProductsLowToHigh() {
    await withStep(6, 'Sorting products by Price: Low to High', () => this.sortDropdown.selectOption('lohi'), 'Products sorted successfully.');
  }

  async getAllProductNames() {
    return this.productNames.allTextContents();
  }

  async getAllProductPrices() {
    const prices = await this.productPrices.allTextContents();
    return prices.map((price) => Number.parseFloat(price.replace('$', '')));
  }

  async getProductData() {
    return this.productCards.evaluateAll((cards) => cards.map((card) => ({
      name: card.querySelector('.inventory_item_name').textContent.trim(),
      price: Number.parseFloat(card.querySelector('.inventory_item_price').textContent.replace('$', ''))
    })));
  }

  async getCheapestProduct() {
    const cheapest = await withStep(7, 'Finding cheapest product', async () => {
      const products = await this.getProductData();
      return products.reduce((current, product) => product.price < current.price ? product : current);
    }, 'Cheapest product identified from the application.');
    logStep(7, `Cheapest product: ${cheapest.name}`);
    logStep(7, `Cheapest price: $${cheapest.price.toFixed(2)}`);
    return cheapest;
  }

  async getMostExpensiveProduct() {
    const mostExpensive = await withStep(8, 'Finding most expensive product', async () => {
      const products = await this.getProductData();
      return products.reduce((current, product) => product.price > current.price ? product : current);
    }, 'Most expensive product identified from the application.');
    logStep(8, `Most expensive product: ${mostExpensive.name}`);
    logStep(8, `Most expensive price: $${mostExpensive.price.toFixed(2)}`);
    return mostExpensive;
  }

  async addProductToCart(productName, stepNumber, productLabel) {
    const displayLabel = productLabel.charAt(0).toUpperCase() + productLabel.slice(1);
    return withStep(stepNumber, `Adding ${productLabel} product to cart`, async () => {
      const productCard = this.productCards.filter({ has: this.page.getByText(productName, { exact: true }) });
      await expect(productCard).toHaveCount(1);
      await productCard.getByRole('button', { name: 'Add to cart' }).click();
    }, `${displayLabel} product added successfully.`);
  }

  async addCheapestAndMostExpensiveProducts() {
    const cheapest = await this.getCheapestProduct();
    const mostExpensive = await this.getMostExpensiveProduct();
    await this.addProductToCart(cheapest.name, 9, 'cheapest');
    await this.addProductToCart(mostExpensive.name, 10, 'most expensive');
    return { cheapest, mostExpensive };
  }

  async getCartCount() {
    return withStep(11, 'Verifying cart count', async () => {
      const count = Number.parseInt(await this.cartBadge.textContent(), 10);
      expect(count).toBe(2);
      return count;
    }, `Cart count = 2`);
  }

  async openCart() {
    await withStep(12, 'Opening cart', () => this.cartLink.click(), 'Cart opened successfully.');
  }
}

module.exports = { InventoryPage };
