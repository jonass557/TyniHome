import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Customer } from '../models/Customer.js';
import { PaymentRecord } from '../models/PaymentRecord.js';
import { AuditLog } from '../models/AuditLog.js';
import { EmailLog } from '../models/EmailLog.js';
import { roundToPence } from '../utils/currency.js';

export async function getDashboardOverview(req, res, next) {
  try {
    const [
      totalOrders,
      newOrders,
      awaitingPayment,
      depositReceived,
      fullyPaid,
      cancelledOrders,
      publishedProducts,
      totalCustomers,
      financialAggregation,
      recentOrders,
      paymentRecords,
      recentAuditLogs,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ['New Request', 'Request Viewed'] } }),
      Order.countDocuments({ status: { $in: ['Customer Contacted', 'Awaiting Payment'] } }),
      Order.countDocuments({ status: 'Deposit Received' }),
      Order.countDocuments({ status: 'Fully Paid' }),
      Order.countDocuments({ status: 'Cancelled' }),
      Product.countDocuments({ isPublished: true }),
      Customer.countDocuments(),
      Order.aggregate([
        {
          $group: {
            _id: null,
            totalOrderValue: { $sum: '$totalAmount' },
            totalCollected: { $sum: '$actualPaidAmount' },
            totalOutstanding: { $sum: '$actualRemainingBalance' },
            totalExpectedDeposit: { $sum: '$expectedInitialPayment' },
          },
        },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(8).lean(),
      PaymentRecord.find().sort({ receivedDate: -1 }).limit(6).lean(),
      AuditLog.find().sort({ createdAt: -1 }).limit(8).lean(),
    ]);

    const stats = financialAggregation[0] || {
      totalOrderValue: 0,
      totalCollected: 0,
      totalOutstanding: 0,
      totalExpectedDeposit: 0,
    };

    // Calculate chart data for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const dailyAggregation = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          ordersCount: { $sum: 1 },
          collectedRevenue: { $sum: '$actualPaidAmount' },
          orderVolume: { $sum: '$totalAmount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Build complete 30-day timeline
    const timeline = [];
    const dateMap = {};
    dailyAggregation.forEach((item) => {
      dateMap[item._id] = item;
    });

    for (let i = 0; i < 30; i++) {
      const d = new Date(thirtyDaysAgo);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const item = dateMap[key];
      timeline.push({
        date: key,
        label: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
        orders: item ? item.ordersCount : 0,
        revenue: item ? roundToPence(item.collectedRevenue) : 0,
        volume: item ? roundToPence(item.orderVolume) : 0,
      });
    }

    return res.json({
      success: true,
      currency: 'USD',
      currencySymbol: '$',
      counts: {
        totalOrders,
        newOrders,
        awaitingPayment,
        depositReceived,
        fullyPaid,
        cancelledOrders,
        publishedProducts,
        totalCustomers,
      },
      financials: {
        totalCollected: roundToPence(stats.totalCollected),
        totalOutstanding: roundToPence(stats.totalOutstanding),
        totalOrderValue: roundToPence(stats.totalOrderValue),
        totalExpectedDeposit: roundToPence(stats.totalExpectedDeposit),
      },
      chartData: timeline,
      recentOrders,
      recentPayments: paymentRecords,
      recentAuditLogs,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAuditAndEmailLogs(req, res, next) {
  try {
    const [auditLogs, emailLogs] = await Promise.all([
      AuditLog.find().sort({ createdAt: -1 }).limit(50),
      EmailLog.find().sort({ createdAt: -1 }).limit(50),
    ]);

    return res.json({
      success: true,
      auditLogs,
      emailLogs,
    });
  } catch (error) {
    next(error);
  }
}
