import mongoose from 'mongoose';

const emailLogSchema = new mongoose.Schema(
  {
    recipient: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    emailType: {
      type: String,
      enum: ['admin_notification', 'customer_acknowledgement', 'status_update', 'custom_customer_email', 'contact_inquiry'],
      required: true,
    },
    orderReference: {
      type: String,
      index: true,
    },
    status: {
      type: String,
      enum: ['sent', 'failed'],
      required: true,
    },
    errorDetails: {
      type: String,
      default: '',
    },
    retryCount: {
      type: Number,
      default: 0,
    },
    htmlPreview: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export const EmailLog = mongoose.model('EmailLog', emailLogSchema);
