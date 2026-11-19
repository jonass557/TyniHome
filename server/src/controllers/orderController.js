import { Order, ORDER_STATUSES } from '../models/Order.js';
import { PaymentRecord } from '../models/PaymentRecord.js';
import { AuditLog } from '../models/AuditLog.js';
import { createOrderRequest } from '../services/orderService.js';
import { emitOrderStatusUpdated, emitPaymentRecorded } from '../services/socketService.js';
import { sendAdminOrderNotification } from '../services/emailService.js';
import { roundToPence, formatGBP } from '../utils/currency.js';

/**
 * Public: Customer submits an order request
 */
export async function submitOrder(req, res, next) {
  try {
    const { productId, quantity, customer, paymentPreference } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, message: 'Please select a product' });
    }

    if (!customer || !customer.fullName || !customer.phoneNumber || !customer.email || !customer.deliveryAddress) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required customer and delivery details',
      });
    }

    const order = await createOrderRequest({
      productId,
      quantity,
      customer,
      paymentPreference,
    });

    return res.status(201).json({
      success: true,
      message: 'Your order request has been successfully submitted!',
      orderReference: order.orderReference,
      data: order,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Public: Customer order tracking by Order Reference + Phone Number
 */
export async function trackOrder(req, res, next) {
  try {
    const { orderReference, phoneNumber } = req.body;

    if (!orderReference || !phoneNumber) {
      return res.status(400).json({
        success: false,
        message: 'Order reference and phone number are required to track your order',
      });
    }

    const cleanRef = orderReference.trim().toUpperCase();
    const cleanPhone = phoneNumber.trim().replace(/\s+/g, '');

    const order = await Order.findOne({ orderReference: cleanRef });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'No order found with the provided reference number',
      });
    }

    // Verify phone matches (ignoring spaces and basic formatting)
    const storedPhone = (order.customer?.phoneNumber || '').replace(/\s+/g, '');
    if (!storedPhone.endsWith(cleanPhone) && !cleanPhone.endsWith(storedPhone)) {
      return res.status(403).json({
        success: false,
        message: 'Phone number does not match this order reference',
      });
    }

    // Fetch confirmed payment records for this order
    const payments = await PaymentRecord.find({ orderId: order._id }).sort({ receivedDate: -1 });

    return res.json({
      success: true,
      data: {
        orderReference: order.orderReference,
        status: order.status,
        createdAt: order.createdAt,
        product: order.product,
        quantity: order.quantity,
        currency: order.currency,
        totalAmount: order.totalAmount,
        paymentPreference: order.paymentPreference,
        depositPercentage: order.depositPercentage,
        expectedInitialPayment: order.expectedInitialPayment,
        actualPaidAmount: order.actualPaidAmount,
        actualRemainingBalance: order.actualRemainingBalance,
        statusHistory: order.statusHistory,
        payments: payments.map((p) => ({
          amount: p.amount,
          paymentMethod: p.paymentMethod,
          receivedDate: p.receivedDate,
          notes: p.notes,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Get all orders with search, filter, and pagination
 */
export async function getAllOrdersAdmin(req, res, next) {
  try {
    const { search, status, paymentPreference, page = 1, limit = 20, sort = 'newest' } = req.query;
    const query = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { orderReference: regex },
        { 'customer.fullName': regex },
        { 'customer.phoneNumber': regex },
        { 'customer.email': regex },
        { 'product.name': regex },
      ];
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    if (paymentPreference && paymentPreference !== 'all') {
      query.paymentPreference = paymentPreference;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Order.countDocuments(query),
    ]);

    return res.json({
      success: true,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: orders,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Get complete single order details with payment history
 */
export async function getOrderDetailsAdmin(req, res, next) {
  try {
    const { idOrRef } = req.params;
    let query;

    if (idOrRef.match(/^[0-9a-fA-F]{24}$/)) {
      query = { _id: idOrRef };
    } else {
      query = { orderReference: idOrRef.toUpperCase() };
    }

    const order = await Order.findOne(query);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Auto update status to "Request Viewed" if it is currently "New Request"
    if (order.status === 'New Request') {
      order.status = 'Request Viewed';
      order.statusHistory.push({
        status: 'Request Viewed',
        changedBy: req.admin?.name || 'Administrator',
        timestamp: new Date(),
        comment: 'Order request opened and viewed by administrator',
      });
      await order.save();
      emitOrderStatusUpdated(order);
    }

    const payments = await PaymentRecord.find({ orderId: order._id }).sort({ receivedDate: -1 });

    return res.json({
      success: true,
      data: order,
      payments,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Update order status
 */
export async function updateOrderStatus(req, res, next) {
  try {
    const { status, comment } = req.body;
    if (!status || !ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${ORDER_STATUSES.join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const oldStatus = order.status;
    order.status = status;
    order.statusHistory.push({
      status,
      changedBy: req.admin?.name || 'Administrator',
      timestamp: new Date(),
      comment: comment || `Status manually changed from "${oldStatus}" to "${status}"`,
    });

    await order.save();

    await AuditLog.create({
      adminEmail: req.admin.email,
      action: 'UPDATE_ORDER_STATUS',
      targetType: 'Order',
      targetId: order._id.toString(),
      details: `Status of ${order.orderReference} changed from "${oldStatus}" to "${status}"`,
    });

    emitOrderStatusUpdated(order);

    return res.json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Add internal note to order
 */
export async function addInternalNote(req, res, next) {
  try {
    const { note } = req.body;
    if (!note || !note.trim()) {
      return res.status(400).json({ success: false, message: 'Note text cannot be empty' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.internalNotes.push({
      note: note.trim(),
      author: req.admin?.name || 'Administrator',
      createdAt: new Date(),
    });

    await order.save();

    return res.json({
      success: true,
      message: 'Internal note added',
      data: order.internalNotes,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Manually Record Payment Received
 * Payments must NEVER be automated. Admin enters amount actually received.
 */
export async function recordManualPayment(req, res, next) {
  try {
    const { amount, paymentMethod, transactionReference, notes, date } = req.body;

    const numericAmount = roundToPence(parseFloat(amount));
    if (!numericAmount || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid payment amount greater than £0.00',
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Create PaymentRecord
    const payment = await PaymentRecord.create({
      orderId: order._id,
      orderReference: order.orderReference,
      amount: numericAmount,
      currency: 'GBP',
      paymentMethod: paymentMethod || 'Bank Transfer (BACS / CHAPS)',
      transactionReference: transactionReference || '',
      notes: notes || '',
      recordedBy: req.admin?.name || 'Administrator',
      receivedDate: date ? new Date(date) : new Date(),
    });

    // Update Order financial accounting
    const newPaidAmount = roundToPence(order.actualPaidAmount + numericAmount);
    const newRemaining = roundToPence(Math.max(0, order.totalAmount - newPaidAmount));

    order.actualPaidAmount = newPaidAmount;
    order.actualRemainingBalance = newRemaining;

    // Determine status recommendation based on manual payment
    let newStatus = order.status;
    let statusComment = `Manually confirmed payment of ${formatGBP(numericAmount)}. Recorded by ${req.admin?.name || 'Admin'}.`;

    if (newRemaining <= 0) {
      newStatus = 'Fully Paid';
      statusComment += ' Order is now fully paid in GBP (£).';
    } else if (order.status === 'New Request' || order.status === 'Request Viewed' || order.status === 'Customer Contacted' || order.status === 'Awaiting Payment') {
      newStatus = 'Deposit Received';
      statusComment += ` Partial deposit received. Remaining balance: ${formatGBP(newRemaining)}.`;
    }

    if (newStatus !== order.status) {
      order.status = newStatus;
      order.statusHistory.push({
        status: newStatus,
        changedBy: req.admin?.name || 'Administrator',
        timestamp: new Date(),
        comment: statusComment,
      });
    }

    await order.save();

    await AuditLog.create({
      adminEmail: req.admin.email,
      action: 'RECORD_PAYMENT',
      targetType: 'Payment',
      targetId: payment._id.toString(),
      details: `Recorded payment of ${formatGBP(numericAmount)} for order ${order.orderReference}`,
    });

    emitPaymentRecorded(order, payment);

    return res.status(201).json({
      success: true,
      message: `Successfully recorded payment of ${formatGBP(numericAmount)}`,
      data: {
        order,
        payment,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Retry sending email notification for an order
 */
export async function retryOrderEmail(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const emailResult = await sendAdminOrderNotification(order);
    if (emailResult.success) {
      order.emailStatus = 'sent';
      order.emailLastError = '';
      await order.save();
      return res.json({ success: true, message: 'Admin notification email sent successfully' });
    } else {
      order.emailStatus = 'failed';
      order.emailRetryCount += 1;
      order.emailLastError = emailResult.error || 'Retry failed';
      await order.save();
      return res.status(500).json({ success: false, message: `Email sending failed: ${emailResult.error}` });
    }
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Export orders to CSV (Excel compatible) with strictly GBP (£) formatting
 */
export async function exportOrdersCSV(req, res, next) {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    const headers = [
      'Order Reference',
      'Order Date',
      'Status',
      'Customer Name',
      'Phone Number',
      'Email',
      'Delivery Address',
      'City',
      'Country',
      'Product Name',
      'Quantity',
      'Unit Price (£)',
      'Product Total (£)',
      'Delivery Fee (£)',
      'Total Amount (£)',
      'Payment Preference',
      'Deposit %',
      'Expected Initial (£)',
      'Expected Remaining (£)',
      'Actual Amount Collected (£)',
      'Actual Outstanding Balance (£)',
      'Email Status',
    ];

    const rows = orders.map((o) => [
      `"${o.orderReference}"`,
      `"${new Date(o.createdAt).toISOString()}"`,
      `"${o.status}"`,
      `"${(o.customer?.fullName || '').replace(/"/g, '""')}"`,
      `"${o.customer?.phoneNumber || ''}"`,
      `"${o.customer?.email || ''}"`,
      `"${(o.customer?.deliveryAddress || '').replace(/"/g, '""')}"`,
      `"${o.customer?.city || ''}"`,
      `"${o.customer?.country || ''}"`,
      `"${(o.product?.name || '').replace(/"/g, '""')}"`,
      o.quantity,
      o.unitPrice.toFixed(2),
      o.productTotal.toFixed(2),
      o.deliveryFee.toFixed(2),
      o.totalAmount.toFixed(2),
      `"${o.paymentPreference}"`,
      o.depositPercentage,
      o.expectedInitialPayment.toFixed(2),
      o.expectedRemainingBalance.toFixed(2),
      o.actualPaidAmount.toFixed(2),
      o.actualRemainingBalance.toFixed(2),
      `"${o.emailStatus}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="TinyHome_Orders_${new Date().toISOString().slice(0, 10)}.csv"`);
    return res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
}
