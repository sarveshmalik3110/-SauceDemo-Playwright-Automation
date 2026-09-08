const path = require('path');
const { test, expect } = require('../fixtures/testFixtures');
const { userData } = require('../utils/testData');
const { generateOrderSummaryPdf } = require('../utils/pdfGenerator');
const { verifyOrderSummaryPdf } = require('../utils/pdfReader');
const { withStep, logStep, logTestStarted, logTestPassed } = require('../utils/logger');

test('SauceDemo end-to-end purchase flow', async ({ loginPage, inventoryPage, cartPage, checkoutPage }) => {
  logTestStarted();

  await test.step('Log in and verify inventory', async () => {
    await loginPage.login(userData.username, userData.password);
    await inventoryPage.verifyInventoryPage();
  });

  let cheapest;
  let mostExpensive;
  await test.step('Sort products and select price extremes dynamically', async () => {
    await inventoryPage.sortProductsLowToHigh();
    const prices = await inventoryPage.getAllProductPrices();
    expect(prices).toEqual([...prices].sort((first, second) => first - second));
    cheapest = await inventoryPage.getCheapestProduct();
    mostExpensive = await inventoryPage.getMostExpensiveProduct();
    expect(cheapest.price).toBe(Math.min(...prices));
    expect(mostExpensive.price).toBe(Math.max(...prices));
    await inventoryPage.addProductToCart(cheapest.name, 9, 'cheapest');
    await inventoryPage.addProductToCart(mostExpensive.name, 10, 'most expensive');
  });

  await test.step('Verify cart contents', async () => {
    await inventoryPage.getCartCount();
    await inventoryPage.openCart();
    await cartPage.verifySelectedProducts([cheapest.name, mostExpensive.name]);
    await cartPage.clickCheckout();
  });

  let orderData;
  await test.step('Complete checkout and verify totals', async () => {
    await checkoutPage.completeCheckout(userData);
    await withStep(17, 'Capturing order details', async () => {
      orderData = await checkoutPage.getOrderSummary();
      const expectedSubtotal = orderData.products.reduce((sum, product) => sum + product.price, 0);
      expect(orderData.subtotal).toBeCloseTo(expectedSubtotal, 2);
      expect(orderData.total).toBeCloseTo(orderData.subtotal + orderData.tax, 2);
      expect(orderData.products.map((product) => product.name)).toEqual(expect.arrayContaining([
        cheapest.name,
        mostExpensive.name
      ]));
      logStep(17, `Subtotal: $${orderData.subtotal.toFixed(2)}`);
      logStep(17, `Tax: $${orderData.tax.toFixed(2)}`);
      logStep(17, `Total: $${orderData.total.toFixed(2)}`);
    }, 'Order details captured and calculations verified.');
    await checkoutPage.clickFinish();
    await checkoutPage.verifyOrderConfirmation();
    orderData.confirmationText = await checkoutPage.getConfirmationText();
  });

  await test.step('Generate and validate order summary PDF', async () => {
    const pdfPath = path.join(__dirname, '..', 'generated-pdfs', 'order-summary.pdf');
    await generateOrderSummaryPdf(orderData, pdfPath);
    await verifyOrderSummaryPdf(pdfPath, orderData, expect);
  });

  logTestPassed();
});
