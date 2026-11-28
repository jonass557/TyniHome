import { getMailerTransporter } from '../config/mailer.js';
import { formatGBP } from '../utils/currency.js';
import { EmailLog } from '../models/EmailLog.js';
import { StoreSettings } from '../models/StoreSettings.js';

/**
 * Builds the Admin Notification HTML Email
 */
function buildAdminNotificationTemplate({ order, settings, dashboardUrl }) {
  const formattedUnitPrice = formatGBP(order.unitPrice);
  const formattedProductTotal = formatGBP(order.productTotal);
  const formattedDeliveryFee = formatGBP(order.deliveryFee);
  const formattedTotalAmount = formatGBP(order.totalAmount);
  const formattedExpectedDeposit = formatGBP(order.expectedInitialPayment);
  const formattedRemainingBalance = formatGBP(order.expectedRemainingBalance);
  const formattedDate = new Date(order.createdAt || Date.now()).toLocaleString('en-US', {
    dateStyle: 'full',
    timeStyle: 'medium',
  });

  const preferenceLabelMap = {
    option_1: `Option 1: Deposit (${order.depositPercentage}%)`,
    option_2: `Option 2: Deposit (${order.depositPercentage}%)`,
    option_3: `Option 3: Deposit (${order.depositPercentage}%)`,
    option_4: `Option 4: Full Payment (${order.depositPercentage}%)`,
    full_payment: `Full Payment (${order.depositPercentage}%)`,
    partial_deposit: `Partial Deposit (${order.depositPercentage}%)`,
  };
  const preferenceLabel = preferenceLabelMap[order.paymentPreference] || `Payment (${order.depositPercentage}%)`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>New Order Request Received - ${order.orderReference}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b; }
    .container { max-width: 650px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .header { background: #0f172a; color: #ffffff; padding: 28px 32px; border-bottom: 3px solid #0f766e; }
    .header h1 { margin: 0 0 6px 0; font-size: 22px; font-weight: 700; letter-spacing: -0.5px; }
    .header p { margin: 0; color: #94a3b8; font-size: 14px; }
    .badge { display: inline-block; background: #0f766e; color: #ffffff; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; margin-top: 10px; }
    .content { padding: 32px; }
    .section-title { font-size: 15px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-top: 24px; margin-bottom: 16px; }
    .data-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px; }
    .data-table td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; }
    .data-table td.label { width: 38%; color: #64748b; font-weight: 500; }
    .data-table td.value { width: 62%; color: #0f172a; font-weight: 600; }
    .highlight-box { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 18px; margin: 24px 0; }
    .highlight-box h3 { margin: 0 0 10px 0; font-size: 15px; color: #166534; font-weight: 700; }
    .btn-container { text-align: center; margin: 32px 0 16px 0; }
    .btn { background: #0f766e; color: #ffffff !important; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: 700; font-size: 15px; display: inline-block; box-shadow: 0 4px 6px rgba(15,118,110,0.25); }
    .footer { background: #f8fafc; padding: 20px 32px; font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>New Customer Order Request</h1>
      <p>A new order request has been logged on <strong>${settings?.storeName || 'TinyHome Living'}</strong></p>
      <div class="badge">Reference: ${order.orderReference}</div>
    </div>
    <div class="content">
      <div class="section-title">Order Overview</div>
      <table class="data-table">
        <tr>
          <td class="label">Order Reference</td>
          <td class="value"><strong>${order.orderReference}</strong></td>
        </tr>
        <tr>
          <td class="label">Submission Date & Time</td>
          <td class="value">${formattedDate}</td>
        </tr>
        <tr>
          <td class="label">Ordered Product</td>
          <td class="value">${order.product?.name || 'N/A'}</td>
        </tr>
        <tr>
          <td class="label">Quantity</td>
          <td class="value">${order.quantity}</td>
        </tr>
        <tr>
          <td class="label">Unit Price</td>
          <td class="value">${formattedUnitPrice}</td>
        </tr>
        <tr>
          <td class="label">Product Total</td>
          <td class="value">${formattedProductTotal}</td>
        </tr>
        <tr>
          <td class="label">Delivery Fee</td>
          <td class="value">${formattedDeliveryFee}</td>
        </tr>
        <tr>
          <td class="label">Total Order Amount</td>
          <td class="value" style="font-size: 16px; color: #0f172a;">${formattedTotalAmount}</td>
        </tr>
      </table>

      <div class="highlight-box">
        <h3>Customer Payment Preference</h3>
        <table class="data-table" style="margin-bottom: 0;">
          <tr>
            <td class="label">Selected Option:</td>
            <td class="value">${preferenceLabel}</td>
          </tr>
          <tr>
            <td class="label">Expected Initial Payment:</td>
            <td class="value" style="color: #15803d; font-size: 16px;">${formattedExpectedDeposit}</td>
          </tr>
          <tr>
            <td class="label">Expected Remaining Balance:</td>
            <td class="value" style="color: #b45309; font-size: 15px;">${formattedRemainingBalance}</td>
          </tr>
        </table>
      </div>

      <div class="section-title">Customer Information</div>
      <table class="data-table">
        <tr>
          <td class="label">Full Name</td>
          <td class="value">${order.customer?.fullName}</td>
        </tr>
        <tr>
          <td class="label">Phone Number</td>
          <td class="value"><a href="tel:${order.customer?.phoneNumber}" style="color: #0f766e; text-decoration: none;">${order.customer?.phoneNumber}</a></td>
        </tr>
        <tr>
          <td class="label">Email Address</td>
          <td class="value"><a href="mailto:${order.customer?.email}" style="color: #0f766e; text-decoration: none;">${order.customer?.email}</a></td>
        </tr>
        <tr>
          <td class="label">Delivery Address</td>
          <td class="value">${order.customer?.deliveryAddress}, ${order.customer?.neighborhood}, ${order.customer?.city}, ${order.customer?.country}</td>
        </tr>
        ${order.customer?.additionalComments ? `
        <tr>
          <td class="label">Customer Comments</td>
          <td class="value" style="font-style: italic;">"${order.customer.additionalComments}"</td>
        </tr>
        ` : ''}
      </table>

      <div class="btn-container">
        <a href="${dashboardUrl}" class="btn">VIEW ORDER IN ADMIN DASHBOARD</a>
      </div>
    </div>
    <div class="footer">
      This is an automated system notification from ${settings?.storeName || 'TinyHome Luxury Living'}.<br>
      Payments must be manually arranged and confirmed with the customer.
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Builds the Customer Order Acknowledgement HTML Email
 */
function buildCustomerAcknowledgementTemplate({ order, settings }) {
  const formattedTotalAmount = formatGBP(order.totalAmount);
  const formattedExpectedDeposit = formatGBP(order.expectedInitialPayment);
  const formattedRemainingBalance = formatGBP(order.expectedRemainingBalance);

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Order Request Received - ${order.orderReference}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b; }
    .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; }
    .header { background: #0f172a; color: #ffffff; padding: 32px; text-align: center; }
    .header h1 { margin: 0 0 8px 0; font-size: 24px; font-weight: 700; color: #ffffff; }
    .header p { margin: 0; color: #94a3b8; font-size: 14px; }
    .content { padding: 32px; }
    .notice { background: #fefce8; border: 1px solid #fef08a; padding: 16px; border-radius: 8px; margin-bottom: 24px; color: #854d0e; font-size: 14px; line-height: 1.5; }
    .order-box { background: #f8fafc; border-radius: 8px; padding: 20px; border: 1px solid #e2e8f0; margin-bottom: 24px; }
    .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
    .row:last-child { border-bottom: none; font-weight: 700; font-size: 16px; color: #0f766e; }
    .footer { background: #f8fafc; padding: 24px; text-align: center; font-size: 13px; color: #64748b; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${settings?.storeName || 'TinyHome Living'}</h1>
      <p>Order Request Acknowledged: <strong>${order.orderReference}</strong></p>
    </div>
    <div class="content">
      <p>Dear <strong>${order.customer?.fullName}</strong>,</p>
      <p>Thank you for your order request for <strong>${order.product?.name}</strong>.</p>
      
      <div class="notice">
        <strong>Important Notice:</strong><br>
        Thank you for your order request. Our team will contact you shortly to confirm your order and arrange payment and delivery.<br><br>
        <em>Please note that no payment has been made through this website. Your submission is an order request only.</em>
      </div>

      <div class="order-box">
        <h3 style="margin-top:0; color:#0f172a; font-size:16px;">Summary of Request</h3>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Product:</strong> ${order.product?.name} (x${order.quantity})</p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Total Amount:</strong> ${formattedTotalAmount}</p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Payment Preference:</strong> ${
          order.paymentPreference === 'option_4' || order.paymentPreference === 'full_payment'
            ? `Full Payment (${order.depositPercentage}%)`
            : `Deposit Option (${order.depositPercentage}%)`
        }</p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Expected Initial Payment:</strong> ${formattedExpectedDeposit}</p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Remaining Balance:</strong> ${formattedRemainingBalance}</p>
      </div>

      <p style="font-size: 14px; color: #475569;">
        You can track the live status of your order anytime at our website using your Order Reference: <strong>${order.orderReference}</strong> and Phone Number: <strong>${order.customer?.phoneNumber}</strong>.
      </p>
    </div>
    <div class="footer">
      ${settings?.storeName || 'TinyHome Living'} &bull; ${settings?.phoneNumber || ''} &bull; ${settings?.contactEmail || ''}
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Sends Admin Notification Email with retry and database logging
 */
export async function sendAdminOrderNotification(order) {
  let settings = await StoreSettings.findOne();
  if (!settings) {
    settings = {
      storeName: 'TinyHome Luxury Living',
      adminNotificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || 'admin@tinyhome.co.uk',
    };
  }

  const envAdminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  const recipient =
    (settings.adminNotificationEmail && settings.adminNotificationEmail !== 'admin@tinyhome.co.uk'
      ? settings.adminNotificationEmail
      : envAdminEmail) ||
    settings.adminNotificationEmail ||
    'contact@tinyhometomy.online';
  const clientUrl = process.env.CLIENT_URL || 'https://tinyhometomy.online';
  const dashboardUrl = `${clientUrl}/admin/orders?ref=${order.orderReference}`;

  const subject = `[NEW ORDER REQUEST] ${order.orderReference} - ${order.customer?.fullName} (${formatGBP(order.totalAmount)})`;
  const html = buildAdminNotificationTemplate({ order, settings, dashboardUrl });

  try {
    const transporter = await getMailerTransporter();
    const from = process.env.SMTP_FROM || `"${settings.storeName}" <${process.env.SMTP_USER || 'contact@tinyhometomy.online'}>`;

    await transporter.sendMail({
      from,
      to: recipient,
      replyTo: order.customer?.email || undefined,
      subject,
      html,
    });

    await EmailLog.create({
      recipient,
      subject,
      emailType: 'admin_notification',
      orderReference: order.orderReference,
      status: 'sent',
      htmlPreview: html,
    });

    return { success: true };
  } catch (error) {
    console.error(`[EmailService] Failed to send admin email for order ${order.orderReference}:`, error.message);

    await EmailLog.create({
      recipient,
      subject,
      emailType: 'admin_notification',
      orderReference: order.orderReference,
      status: 'failed',
      errorDetails: error.message,
      retryCount: (order.emailRetryCount || 0) + 1,
      htmlPreview: html,
    });

    return { success: false, error: error.message };
  }
}

/**
 * Sends Customer Order Acknowledgement Email
 */
export async function sendCustomerOrderAcknowledgement(order) {
  const settings = await StoreSettings.findOne();
  if (settings && settings.sendCustomerOrderAcknowledgement === false) {
    return { success: true, skipped: true };
  }

  const recipient = order.customer?.email;
  if (!recipient) return { success: false, message: 'No customer email provided' };

  const subject = `Order Request Received: ${order.orderReference} - ${settings?.storeName || 'TinyHome Living'}`;
  const html = buildCustomerAcknowledgementTemplate({ order, settings });

  try {
    const transporter = await getMailerTransporter();
    const from = process.env.SMTP_FROM || `"${settings?.storeName || 'TinyHome'}" <orders@tinyhome.co.uk>`;

    await transporter.sendMail({
      from,
      to: recipient,
      subject,
      html,
    });

    await EmailLog.create({
      recipient,
      subject,
      emailType: 'customer_acknowledgement',
      orderReference: order.orderReference,
      status: 'sent',
      htmlPreview: html,
    });

    return { success: true };
  } catch (error) {
    console.warn(`[EmailService] Customer email failed for ${order.orderReference}:`, error.message);

    await EmailLog.create({
      recipient,
      subject,
      emailType: 'customer_acknowledgement',
      orderReference: order.orderReference,
      status: 'failed',
      errorDetails: error.message,
    });

    return { success: false, error: error.message };
  }
}

/**
 * Sends a Contact Page Inquiry Email to the professional store email with replyTo set to the visitor
 */
export async function sendContactInquiryEmail({ name, email, message }) {
  const settings = await StoreSettings.findOne();
  const recipient =
    settings?.contactEmail ||
    settings?.adminNotificationEmail ||
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    'contact@tinyhometomy.online';

  const storeName = settings?.storeName || 'TinyHome Luxury Living';
  const subject = `[Contact Site] Nouveau message de ${name}`;

  const escapeHtml = (str = '') =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background: #f8fafc; padding: 24px; color: #1e293b; }
    .card { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; }
    .header { background: #0f172a; color: #ffffff; padding: 24px 28px; border-bottom: 3px solid #0f766e; }
    .header h2 { margin: 0; font-size: 20px; }
    .body { padding: 28px; font-size: 14px; line-height: 1.6; }
    .meta { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px; }
    .msg { background: #f0fdf4; border-left: 4px solid #0f766e; padding: 16px; border-radius: 6px; white-space: pre-wrap; }
    .footer { background: #f8fafc; padding: 16px 28px; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h2>Nouveau message via ${escapeHtml(storeName)}</h2>
    </div>
    <div class="body">
      <div class="meta">
        <div><strong>Nom :</strong> ${escapeHtml(name)}</div>
        <div><strong>Email :</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></div>
      </div>
      <p><strong>Message :</strong></p>
      <div class="msg">${escapeHtml(message)}</div>
    </div>
    <div class="footer">
      Répondez directement à cet e-mail pour écrire à ${escapeHtml(name)} (${escapeHtml(email)}).
    </div>
  </div>
</body>
</html>
  `;

  const transporter = await getMailerTransporter();
  const from = process.env.SMTP_FROM || `"${storeName}" <${process.env.SMTP_USER || 'contact@tinyhometomy.online'}>`;

  await transporter.sendMail({
    from,
    to: recipient,
    replyTo: email,
    subject,
    html,
  });

  await EmailLog.create({
    recipient,
    subject,
    emailType: 'contact_inquiry',
    status: 'sent',
    htmlPreview: html,
  });

  return { success: true };
}
