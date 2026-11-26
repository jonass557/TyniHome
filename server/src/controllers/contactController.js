import { sendContactInquiryEmail } from '../services/emailService.js';

export async function submitContactInquiry(req, res, next) {
  try {
    const { name, email, message } = req.body;

    if (!name || !name.trim() || !email || !email.trim() || !message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your name, email address, and message.',
      });
    }

    await sendContactInquiryEmail({
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    });

    return res.status(200).json({
      success: true,
      message: 'Your inquiry has been sent successfully.',
    });
  } catch (error) {
    next(error);
  }
}
