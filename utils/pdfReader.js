const fs = require('fs');
const { PDFParse } = require('pdf-parse');
const { withStep, logStep } = require('./logger');

async function readPdfText(pdfPath) {
  return withStep(21, 'Reading generated PDF', async () => {
    const buffer = await fs.promises.readFile(pdfPath);
    const parser = new PDFParse({ data: buffer });
    try {
      const parsedPdf = await parser.getText();
      return parsedPdf.text;
    } finally {
      await parser.destroy();
    }
  }, 'PDF content extracted successfully.');
}

async function verifyOrderSummaryPdf(pdfPath, orderData, expect) {
  const pdfText = await readPdfText(pdfPath);
  await withStep(22, 'Validating PDF details', async () => {
    expect(pdfText).toContain('SAUCEDEMO ORDER SUMMARY');
    expect(pdfText).toContain('Order Status: Completed');
    orderData.products.forEach((product) => {
      expect(pdfText).toContain(product.name);
      expect(pdfText).toContain(`$${product.price.toFixed(2)}`);
    });
    logStep(22, 'Product names verified.');
    logStep(22, 'Product prices verified.');
    expect(pdfText).toContain(`Subtotal: $${orderData.subtotal.toFixed(2)}`);
    logStep(22, 'Subtotal verified.');
    expect(pdfText).toContain(`Tax: $${orderData.tax.toFixed(2)}`);
    logStep(22, 'Tax verified.');
    expect(pdfText).toContain(`Total: $${orderData.total.toFixed(2)}`);
    logStep(22, 'Total verified.');
    const normalizedPdfText = pdfText.replace(/\s+/g, ' ').trim();
    expect(normalizedPdfText).toContain(orderData.confirmationText);
  }, 'PDF product names, prices, subtotal, tax, and total verified.');
  return pdfText;
}

module.exports = { readPdfText, verifyOrderSummaryPdf };
