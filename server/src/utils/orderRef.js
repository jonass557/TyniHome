import crypto from 'crypto';

/**
 * Generates a unique, professional order reference code.
 * Format: ORD-YYYYMMDD-XXXX
 * Example: ORD-20261118-9B21
 */
export function generateOrderReference() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();

  return `ORD-${year}${month}${day}-${randomSuffix}`;
}
