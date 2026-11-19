/**
 * British Pound Sterling (£ GBP) Currency Utility
 * 
 * Enforces British Pound Sterling (£ GBP) currency formatting
 * across all calculations, logs, receipts, and emails.
 */

export const CURRENCY_CODE = 'GBP';
export const CURRENCY_SYMBOL = '£';

/**
 * Format a numeric amount to standard GBP currency format.
 * Example: 1000 -> "£1,000.00"
 * @param {number|string} amount 
 * @param {boolean} includeDecimals
 * @returns {string}
 */
export function formatGBP(amount, includeDecimals = true) {
  const numeric = typeof amount === 'number' ? amount : parseFloat(amount) || 0;
  
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(numeric);
}

/**
 * Round a currency value to 2 decimal places to avoid floating point issues.
 * @param {number} value 
 * @returns {number}
 */
export function roundToPence(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}
