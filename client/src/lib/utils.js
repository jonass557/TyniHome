import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * British Pound Sterling (£ GBP) Formatter
 * Used across the entire platform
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
 * Client-side calculation preview helper
 * Always mirroring backend logic
 */
export function calculateFinancials({
  unitPrice = 0,
  quantity = 1,
  deliveryFee = 0,
  depositPercentage = 65,
  paymentPreference = 'partial_deposit',
}) {
  const parsedQty = Math.max(1, parseInt(quantity, 10) || 1);
  const price = Math.max(0, parseFloat(unitPrice) || 0);
  const delivery = Math.max(0, parseFloat(deliveryFee) || 0);

  const productTotal = Math.round((price * parsedQty + Number.EPSILON) * 100) / 100;
  const grandTotal = Math.round((productTotal + delivery + Number.EPSILON) * 100) / 100;

  if (paymentPreference === 'full_payment') {
    return {
      productTotal,
      deliveryFee: delivery,
      totalAmount: grandTotal,
      depositPercentage: 100,
      expectedInitialPayment: grandTotal,
      expectedRemainingBalance: 0,
    };
  }

  const effectiveDepositPct = Math.min(100, Math.max(1, parseFloat(depositPercentage) || 65));
  const expectedInitial = Math.round((grandTotal * (effectiveDepositPct / 100) + Number.EPSILON) * 100) / 100;
  const remaining = Math.round((grandTotal - expectedInitial + Number.EPSILON) * 100) / 100;

  return {
    productTotal,
    deliveryFee: delivery,
    totalAmount: grandTotal,
    depositPercentage: effectiveDepositPct,
    expectedInitialPayment: expectedInitial,
    expectedRemainingBalance: remaining,
  };
}
