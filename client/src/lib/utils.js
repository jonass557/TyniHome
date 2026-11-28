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
  depositPercentage = 65,
  fullPaymentPercentage = 100,
  paymentPreference = 'partial_deposit',
}) {
  const parsedQty = Math.max(1, parseInt(quantity, 10) || 1);
  const price = Math.max(0, parseFloat(unitPrice) || 0);
  const delivery = Math.max(0, parseFloat(deliveryFee) || 0);

  const productTotal = Math.round((price * parsedQty + Number.EPSILON) * 100) / 100;
  const grandTotal = Math.round((productTotal + delivery + Number.EPSILON) * 100) / 100;

  const activePct =
    paymentPreference === 'full_payment'
      ? Math.min(100, Math.max(1, parseFloat(fullPaymentPercentage) || 100))
      : Math.min(100, Math.max(1, parseFloat(depositPercentage) || 65));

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
