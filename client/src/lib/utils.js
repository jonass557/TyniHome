import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * US Dollar ($ USD) Formatter
 * Used across the entire platform
 */
export function formatGBP(amount, includeDecimals = true) {
  const numeric = typeof amount === 'number' ? amount : parseFloat(amount) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(numeric);
}

/**
 * Client-side calculation preview helper
 * Always mirroring backend logic
 */
export function calculateFinancials({
  unitPrice = 0,
  quantity = 1,
  deliveryFee = 0,
  option1Percentage = 10,
  option2Percentage = 15,
  depositPercentage = 65,
  fullPaymentPercentage = 100,
  paymentPreference = 'option_3',
}) {
  const parsedQty = Math.max(1, parseInt(quantity, 10) || 1);
  const price = Math.max(0, parseFloat(unitPrice) || 0);
  const delivery = Math.max(0, parseFloat(deliveryFee) || 0);

  const productTotal = Math.round((price * parsedQty + Number.EPSILON) * 100) / 100;
  const grandTotal = Math.round((productTotal + delivery + Number.EPSILON) * 100) / 100;

  let rawPct = depositPercentage;
  if (paymentPreference === 'option_1') rawPct = option1Percentage;
  else if (paymentPreference === 'option_2') rawPct = option2Percentage;
  else if (paymentPreference === 'option_3' || paymentPreference === 'partial_deposit') rawPct = depositPercentage;
  else rawPct = fullPaymentPercentage;

  const activePct = Math.min(100, Math.max(1, parseFloat(rawPct) || 65));

  const expectedInitial = Math.round((grandTotal * (activePct / 100) + Number.EPSILON) * 100) / 100;
  const remaining = Math.round((grandTotal - expectedInitial + Number.EPSILON) * 100) / 100;

  return {
    productTotal,
    deliveryFee: delivery,
    totalAmount: grandTotal,
    depositPercentage: activePct,
    expectedInitialPayment: expectedInitial,
    expectedRemainingBalance: remaining,
  };
}
