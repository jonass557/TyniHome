import assert from 'assert';
import { formatGBP, roundToPence } from '../src/utils/currency.js';
import { generateOrderReference } from '../src/utils/orderRef.js';

console.log('[Test] Running Financial & Currency Unit Tests...');

// 1. Currency Formatting
assert.strictEqual(formatGBP(1000), '$1,000.00');
assert.strictEqual(formatGBP(48500), '$48,500.00');
assert.strictEqual(formatGBP(0), '$0.00');
assert.strictEqual(formatGBP('250.5'), '$250.50');
console.log('✓ Currency formatting ($ USD) passed.');

// 2. Round to Pence
assert.strictEqual(roundToPence(1000.004), 1000.00);
assert.strictEqual(roundToPence(1000.006), 1000.01);
assert.strictEqual(roundToPence(650.00), 650.00);
console.log('✓ Round to pence passed.');

// 3. Order Reference format
const ref = generateOrderReference();
assert.match(ref, /^ORD-\d{8}-[A-F0-9]{6}$/);
console.log(`✓ Order reference format valid: ${ref}`);

// 4. Financial Deposit Calculation Simulation
const productPrice = 44950;
const quantity = 1;
const deliveryFee = 250;
const totalAmount = roundToPence(productPrice * quantity + deliveryFee); // 45200
assert.strictEqual(totalAmount, 45200);

const depositPct = 65;
const expectedInitial = roundToPence(totalAmount * (depositPct / 100)); // 29380
const expectedRemaining = roundToPence(totalAmount - expectedInitial); // 15820

assert.strictEqual(expectedInitial, 29380);
assert.strictEqual(expectedRemaining, 15820);
assert.strictEqual(expectedInitial + expectedRemaining, totalAmount);
console.log('✓ Financial deposit calculation simulation (65% / 35%) passed.');

console.log('ALL UNIT TESTS PASSED SUCCESSFULLY! 🚀');
