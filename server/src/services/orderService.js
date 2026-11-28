import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Customer } from '../models/Customer.js';
import { StoreSettings } from '../models/StoreSettings.js';
import { generateOrderReference } from '../utils/orderRef.js';
import { roundToPence } from '../utils/currency.js';
import { sendAdminOrderNotification, sendCustomerOrderAcknowledgement } from './emailService.js';
import { emitNewOrder } from './socketService.js';

/**
 * Creates and processes a new customer order request with strict backend calculation.
 */
export async function createOrderRequest(orderData) {
  const { productId, quantity = 1, customer, paymentPreference = 'partial_deposit' } = orderData;

  const parsedQty = parseInt(quantity, 10);
  if (!parsedQty || parsedQty < 1) {
    const error = new Error('Order quantity must be at least 1');
    error.statusCode = 400;
    throw error;
  }

  // 1. Fetch genuine product from MongoDB
  const product = await Product.findById(productId).populate('category');
  if (!product) {
    const error = new Error('Selected product does not exist');
    error.statusCode = 404;
    throw error;
  }

  if (!product.isPublished) {
    const error = new Error('This product is not currently available for ordering');
    error.statusCode = 400;
    throw error;
  }

  // Check stock if tracked
  if (product.trackStock && product.stock < parsedQty) {
    const error = new Error(`Insufficient stock. Only ${product.stock} units available.`);
    error.statusCode = 400;
    throw error;
  }

  // 2. Fetch current store settings from MongoDB
  let settings = await StoreSettings.findOne();
  if (!settings) {
    settings = await StoreSettings.create({
      defaultDepositPercentage: 65,
      allowPartialPayment: true,
      standardDeliveryFee: 250,
      adminNotificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || 'admin@tinyhome.co.uk',
    });
  }

  // 3. Backend financial calculation (Strictly GBP £)
  // Effective unit price (honors active promotional price if lower than base price)
  const unitPrice = roundToPence(
    product.promotionalPrice && product.promotionalPrice > 0 && product.promotionalPrice < product.price
      ? product.promotionalPrice
      : product.price
  );

  const productTotal = roundToPence(unitPrice * parsedQty);
  const deliveryFee = roundToPence(settings.standardDeliveryFee || 0);
  const totalAmount = roundToPence(productTotal + deliveryFee);

  // Validate payment preference across the 4 configured options
  let effectivePreference = paymentPreference || 'option_3';
  if (!settings.allowPartialPayment || settings.requireFullPaymentOnly) {
    effectivePreference = 'option_4';
  }

  let depositPercentage = 100;
  if (effectivePreference === 'option_1') {
    depositPercentage = settings.option1Percentage ?? 10;
  } else if (effectivePreference === 'option_2') {
    depositPercentage = settings.option2Percentage ?? 15;
  } else if (effectivePreference === 'option_3' || effectivePreference === 'partial_deposit') {
    depositPercentage = settings.defaultDepositPercentage ?? 65;
  } else {
    effectivePreference = effectivePreference === 'full_payment' ? 'full_payment' : 'option_4';
    depositPercentage = settings.fullPaymentPercentage ?? 100;
  }

  const expectedInitialPayment = roundToPence(totalAmount * (depositPercentage / 100));
  const expectedRemainingBalance = roundToPence(totalAmount - expectedInitialPayment);

  // 4. Generate unique order reference
  let orderReference = generateOrderReference();
  let exists = await Order.findOne({ orderReference });
  while (exists) {
    orderReference = generateOrderReference();
    exists = await Order.findOne({ orderReference });
  }

  // 5. Update or create Customer record
  let customerDoc = await Customer.findOne({
    $or: [{ email: customer.email.toLowerCase() }, { phoneNumber: customer.phoneNumber }],
  });

  if (customerDoc) {
    customerDoc.totalOrdersCount += 1;
    customerDoc.lastOrderDate = new Date();
    customerDoc.deliveryAddress = customer.deliveryAddress;
    customerDoc.city = customer.city;
    customerDoc.neighborhood = customer.neighborhood;
    await customerDoc.save();
  } else {
    customerDoc = await Customer.create({
      fullName: customer.fullName,
      phoneNumber: customer.phoneNumber,
      email: customer.email.toLowerCase(),
      country: customer.country || 'United States',
      city: customer.city,
      neighborhood: customer.neighborhood,
      deliveryAddress: customer.deliveryAddress,
      totalOrdersCount: 1,
    });
  }

  // 6. Save Order in MongoDB BEFORE attempting email notification
  const order = await Order.create({
    orderReference,
    customer: {
      fullName: customer.fullName,
      phoneNumber: customer.phoneNumber,
      email: customer.email.toLowerCase(),
      country: customer.country || 'United States',
      city: customer.city,
      neighborhood: customer.neighborhood,
      deliveryAddress: customer.deliveryAddress,
      additionalComments: customer.additionalComments || '',
    },
    product: {
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images && product.images.length > 0 ? product.images[0] : '',
      categoryName: product.category?.name || 'Modular Home',
    },
    currency: 'USD',
    quantity: parsedQty,
    unitPrice,
    productTotal,
    deliveryFee,
    totalAmount,
    paymentPreference: effectivePreference,
    depositPercentage,
    expectedInitialPayment,
    expectedRemainingBalance,
    actualPaidAmount: 0,
    actualRemainingBalance: totalAmount,
    status: 'New Request',
    statusHistory: [
      {
        status: 'New Request',
        changedBy: 'Customer Submission',
        timestamp: new Date(),
        comment: 'Initial customer order request submitted via website',
      },
    ],
    emailStatus: 'pending',
  });

  // 7. Emit real-time notification to admin via Socket.IO
  try {
    emitNewOrder(order);
  } catch (socketErr) {
    console.warn('[Socket.IO] Error emitting new order:', socketErr.message);
  }

  // 8. Send Admin & Customer email notifications asynchronously
  // Note: Order is already safely stored in MongoDB
  (async () => {
    try {
      const adminEmailResult = await sendAdminOrderNotification(order);
      if (adminEmailResult.success) {
        order.emailStatus = 'sent';
      } else {
        order.emailStatus = 'failed';
        order.emailLastError = adminEmailResult.error || 'Failed to dispatch';
      }
      await order.save();

      // Customer acknowledgement
      await sendCustomerOrderAcknowledgement(order);
    } catch (emailErr) {
      console.error('[OrderService] Email background dispatch failed:', emailErr.message);
      order.emailStatus = 'failed';
      order.emailLastError = emailErr.message;
      await order.save();
    }
  })();

  return order;
}
