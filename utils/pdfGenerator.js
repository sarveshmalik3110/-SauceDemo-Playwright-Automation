const fs = require('fs');
const path = require('path');
const { PDFDocument, StandardFonts } = require('pdf-lib');
const { withStep } = require('./logger');

const formatCurrency = (value) => `$${value.toFixed(2)}`;

async function generateOrderSummaryPdf(orderData, outputPath = path.join(__dirname, '..', 'generated-pdfs', 'order-summary.pdf')) {
  return withStep(20, 'Generating Order Summary PDF', async () => {
    await fs.promises.mkdir(path.dirname(outputPath), { recursive: true });
    const document = await PDFDocument.create();
    const page = document.addPage([612, 792]);
    const font = await document.embedFont(StandardFonts.Helvetica);
    const boldFont = await document.embedFont(StandardFonts.HelveticaBold);
    let y = 742;
    const drawLine = (text, options = {}) => {
      page.drawText(text, { x: options.x || 50, y, size: options.size || 12, font: options.bold ? boldFont : font });
      y -= options.gap || 20;
    };

    drawLine('SAUCEDEMO ORDER SUMMARY', { size: 18, bold: true, x: 180, gap: 34 });
    drawLine('Order Status: Completed', { gap: 28 });
    drawLine('Products:', { bold: true });
    orderData.products.forEach((product, index) => {
      drawLine(`${index + 1}. ${product.name}`);
      drawLine(`   Price: ${formatCurrency(product.price)}`, { gap: 24 });
    });
    drawLine(`Subtotal: ${formatCurrency(orderData.subtotal)}`);
    drawLine(`Tax: ${formatCurrency(orderData.tax)}`);
    drawLine(`Total: ${formatCurrency(orderData.total)}`);
    y -= 8;
    const confirmation = `Order Confirmation: ${orderData.confirmationText}`;
    confirmation.match(/.{1,78}(?:\s+|$)/g).forEach((line) => drawLine(line.trim(), { gap: 18 }));

    const bytes = await document.save();
    await fs.promises.writeFile(outputPath, bytes);
    return outputPath;
  }, `PDF generated successfully: ${path.relative(path.join(__dirname, '..'), outputPath).replace(/\\/g, '/')}`);
}

module.exports = { generateOrderSummaryPdf };
