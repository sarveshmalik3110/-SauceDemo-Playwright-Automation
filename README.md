# SauceDemo Playwright Automation

A maintainable JavaScript Playwright Test framework for the complete SauceDemo purchase flow. The test logs in, discovers the cheapest and most expensive products from the sorted UI, completes checkout, generates an order-summary PDF, and validates the extracted PDF text against values captured from the application.

## Prerequisites

- Node.js 18 or newer
- npm
- Network access to `https://www.saucedemo.com`

## Installation

```bash
npm install
npx playwright install
```

## Project Structure

```text
saucedemo-playwright/
├── tests/purchase.spec.js
├── pages/                  # Login, inventory, cart, and checkout POMs
├── fixtures/testFixtures.js
├── utils/                  # Logger, test data, PDF generation, and PDF reading
├── test-data/userData.json
├── reports/
├── screenshots/
├── generated-pdfs/
├── playwright.config.js
├── package.json
└── README.md
```

## Running Tests

```bash
npx playwright test
npx playwright test tests/purchase.spec.js --headed
npx playwright test tests/purchase.spec.js --debug
npx playwright show-report
```

The default run is headless. The headed purchase command opens a visible Chromium browser and prints each major automation step, dynamic product value, order total, PDF action, and failure message to the terminal. `--debug` enables Playwright Inspector. After a run, `npx playwright show-report` opens the HTML report. The equivalent npm shortcuts are `npm test`, `npm run test:headed`, `npm run test:debug`, and `npm run report`.

## Console Logging

`utils/logger.js` provides reusable `logStep`, `logInfo`, `logSuccess`, `logError`, and `withStep` helpers. Page objects log near the UI action they own, while the test logs calculated order details. Passwords are never written to the terminal; the username is safe to display because it is not secret.

## Configuration and Diagnostics

`playwright.config.js` uses the SauceDemo base URL, a 60-second test timeout, a 10-second assertion timeout, HTML plus list reporters, and one local retry. CI uses two retries and one worker. Screenshots and videos are retained on failures, while a trace is captured on the first retry. Playwright attaches these artifacts to the HTML report.

## PDF Generation and Validation

After the order confirmation page is verified, `utils/pdfGenerator.js` writes `generated-pdfs/order-summary.pdf` with product names, prices, subtotal, tax, total, and confirmation text. `utils/pdfReader.js` extracts the PDF text with `pdf-parse` and asserts every important field against the order data captured from the overview UI. A mismatch fails the test.

## Test Design

The test is intentionally a short business flow. UI details live in page objects, reusable Playwright objects are injected through custom fixtures, credentials and checkout values live in `test-data/userData.json`, and PDF concerns are isolated in utilities. Product names and prices are never hardcoded: the test sorts the inventory and computes both extremes from rendered product cards.

To change test credentials or checkout data, edit `test-data/userData.json`. The page objects do not contain credentials.

## CI/CD

A CI job can install dependencies and browsers, then execute:

```bash
npm ci
npx playwright install --with-deps
npm test
```

Set `CI=true` in the pipeline to enable the CI retry and worker settings. Preserve `reports/html`, `test-results`, and `generated-pdfs` as CI artifacts when diagnosing failures.
