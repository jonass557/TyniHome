import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

let transporter = null;

export async function getMailerTransporter() {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    transporter = nodemailer.createTransporter({
      host,
      port,
      secure: process.env.SMTP_SECURE === 'true' || port === 465,
      auth: { user, pass },
      tls: {
        rejectUnauthorized: false,
      },
    });
    console.log(`[SMTP] Initialized SMTP transporter for host ${host}`);
  } else {
    // Development fallback using Ethereal test account or simulated logger
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransporter({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log(`[SMTP] Created Ethereal test mail transporter (User: ${testAccount.user})`);
    } catch (err) {
      console.warn('[SMTP] Could not create Ethereal account, using console transporter:', err.message);
      // Fallback pseudo transporter
      transporter = {
        sendMail: async (options) => {
          console.log(`[SMTP SIMULATED] To: ${options.to} | Subject: ${options.subject}`);
          return { messageId: `simulated-${Date.now()}` };
        },
      };
    }
  }

  return transporter;
}
