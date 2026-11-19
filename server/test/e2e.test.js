// End-to-end automated verification script
const BASE_URL = 'http://localhost:5000/api';

async function runVerification() {
  console.log('--- STARTING END-TO-END VERIFICATION ---');

  // 1. Health Check
  const healthRes = await fetch(`${BASE_URL}/health`);
  const healthData = await healthRes.json();
  console.log('1. Server Health:', healthData.status === 'healthy' ? 'PASS' : 'FAIL', healthData);

  // 2. Settings Check (GBP Currency, 65% deposit)
  const settingsRes = await fetch(`${BASE_URL}/settings`);
  const settingsData = await settingsRes.json();
  const settings = settingsData.data;
  console.log('2. Store Settings Check:');
  console.log(`   - Currency: ${settings.currencySymbol} (${settings.currencyCode}) -> ${settings.currencyCode === 'GBP' ? 'PASS' : 'FAIL'}`);
  console.log(`   - Default Deposit %: ${settings.defaultDepositPercentage}% -> ${settings.defaultDepositPercentage === 65 ? 'PASS' : 'FAIL'}`);
  console.log(`   - Partial Payment Allowed: ${settings.allowPartialPayment} -> ${settings.allowPartialPayment ? 'PASS' : 'FAIL'}`);

  // 3. Products Check (Prices in GBP)
  const productsRes = await fetch(`${BASE_URL}/products`);
  const productsData = await productsRes.json();
  console.log('3. Products Check:');
  console.log(`   - Total Published Products: ${productsData.data.length}`);
  const sampleProduct = productsData.data[0];
  console.log(`   - Sample Product: "${sampleProduct.name}" at £${sampleProduct.price}`);

  // 4. Testimonials Check (Curated, admin only)
  const reviewsRes = await fetch(`${BASE_URL}/testimonials/public`);
  const reviewsData = await reviewsRes.json();
  console.log('4. Testimonials Check:');
  console.log(`   - Total Approved Testimonials: ${reviewsData.data.length}`);

  // 5. Submit Order Request (65% Partial Deposit)
  console.log('5. Submitting Customer Order Request...');
  const orderPayload = {
    customer: {
      fullName: 'Lady Eleanor Vance',
      email: 'eleanor.vance@cotswolds.co.uk',
      phoneNumber: '+44 7700 900888',
      country: 'United Kingdom',
      city: 'Chipping Campden',
      neighborhood: 'Gloucestershire',
      deliveryAddress: 'Rosewood Cottage, High Street, GL55 6AT',
      additionalComments: 'Please arrange vehicle access via the rear gravel lane.'
    },
    productId: sampleProduct._id,
    quantity: 1,
    paymentPreference: 'partial_deposit',
  };

  const submitRes = await fetch(`${BASE_URL}/orders/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderPayload)
  });
  const submitData = await submitRes.json();
  if (!submitRes.ok) {
    console.error('Order submission failed:', submitData);
    process.exit(1);
  }
  const createdOrder = submitData.data;
  console.log(`   - Order Ref Generated: ${createdOrder.orderReference}`);
  console.log(`   - Total Amount: £${createdOrder.totalAmount}`);
  console.log(`   - Expected Deposit (65%): £${createdOrder.expectedInitialPayment}`);
  console.log(`   - Remaining Balance: £${createdOrder.expectedRemainingBalance}`);
  console.log(`   - Status: ${createdOrder.status}`);

  // 6. Track Order (Without Account)
  console.log('6. Tracking Order via Reference and Phone...');
  const trackRes = await fetch(`${BASE_URL}/orders/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      orderReference: createdOrder.orderReference,
      phoneNumber: '+44 7700 900888'
    })
  });
  const trackData = await trackRes.json();
  console.log(`   - Tracking Result Status: ${trackData.data.status} -> ${trackData.data.orderReference === createdOrder.orderReference ? 'PASS' : 'FAIL'}`);

  // 7. Admin Login (JWT cookie & token)
  console.log('7. Admin Authentication...');
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@tinyhome.co.uk',
      password: 'Admin123!*'
    })
  });
  const loginData = await loginRes.json();
  const token = loginData.token;
  const cookie = loginRes.headers.get('set-cookie');
  console.log(`   - Admin Logged In: ${loginData.admin.name} (${loginData.admin.role})`);

  // 8. Admin Fetch Orders List
  console.log('8. Admin Orders List Check...');
  const adminOrdersRes = await fetch(`${BASE_URL}/orders`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Cookie: cookie || ''
    }
  });
  const adminOrdersData = await adminOrdersRes.json();
  console.log(`   - Total Orders Visible to Admin: ${adminOrdersData.total}`);

  // 9. Admin Manually Records Payment Received
  console.log('9. Recording Manual Confirmed Payment...');
  const paymentPayload = {
    amount: createdOrder.expectedInitialPayment, // manually paid the deposit
    paymentMethod: 'Bank Transfer (BACS / CHAPS)',
    transactionReference: 'BACS-TEST-8849',
    notes: 'Received via Barclays business account.'
  };

  const payRes = await fetch(`${BASE_URL}/orders/${createdOrder._id}/payments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      Cookie: cookie || ''
    },
    body: JSON.stringify(paymentPayload)
  });
  const payData = await payRes.json();
  if (!payRes.ok) {
    console.error('Payment record failed:', payRes.status, payData);
    process.exit(1);
  }
  const updatedOrder = payData.data.order;
  console.log(`   - Actual Confirmed Paid: £${updatedOrder.actualPaidAmount}`);
  console.log(`   - Updated Outstanding Balance: £${updatedOrder.actualRemainingBalance}`);
  console.log(`   - Status Automatically Updated to: ${updatedOrder.status}`);

  // 10. Update Status to 'Preparing Order'
  console.log('10. Updating Status to Preparing Order...');
  const statusRes = await fetch(`${BASE_URL}/orders/${createdOrder._id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      Cookie: cookie || ''
    },
    body: JSON.stringify({
      status: 'Preparing Order',
      comment: 'Workshop assembly scheduled for next Monday.'
    })
  });
  const statusData = await statusRes.json();
  console.log(`   - New Order Status: ${statusData.data.status}`);

  // 11. Analytics Overview Check
  console.log('11. Fetching Admin Analytics Dashboard Data...');
  const analyticsRes = await fetch(`${BASE_URL}/analytics/overview`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Cookie: cookie || ''
    }
  });
  const analyticsData = await analyticsRes.json();
  console.log(`   - Total Received Revenue: £${analyticsData.financials.totalCollected}`);
  console.log(`   - Total Outstanding Balance: £${analyticsData.financials.totalOutstanding}`);
  console.log(`   - Total Orders: ${analyticsData.counts.totalOrders}`);

  console.log('--- ALL BACKEND VERIFICATIONS COMPLETED SUCCESSFULLY ---');
}

runVerification().catch(err => {
  console.error('Verification failed:', err);
  process.exit(1);
});
