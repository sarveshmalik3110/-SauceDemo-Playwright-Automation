const separator = '# ========================================';

function logStep(stepNumber, message) {
  console.log(`[STEP ${stepNumber}] ${message}`);
}

function logInfo(message) {
  console.log(`[INFO] ${message}`);
}

function logSuccess(message) {
  console.log(`[SUCCESS] ${message}`);
}

function logError(stepNumber, message, error) {
  const detail = error instanceof Error ? error.message : error;
  console.error(`[FAILED] STEP ${stepNumber} - ${message}${detail ? ` ${detail}` : ''}`);
}

async function withStep(stepNumber, message, action, successMessage = 'Completed successfully.') {
  logStep(stepNumber, `${message}...`);
  try {
    const result = await action();
    logSuccess(`[STEP ${stepNumber}] ${successMessage}`);
    return result;
  } catch (error) {
    logError(stepNumber, `${message} could not be completed.`, error);
    throw error;
  }
}

function logTestStarted() {
  console.log(`\n${separator}`);
  console.log('SAUCEDEMO PURCHASE TEST STARTED');
}

function logTestPassed() {
  console.log(`\n${separator}`);
  console.log('SAUCEDEMO PURCHASE TEST PASSED');
  console.log(separator);
}

module.exports = {
  logStep,
  logInfo,
  logSuccess,
  logError,
  withStep,
  logTestStarted,
  logTestPassed
};
