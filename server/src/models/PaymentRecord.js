import mongoose from 'mongoose';

const paymentRecordSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },
    orderReference: {
      type: String,
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount in USD ($) is required'],
      min: [0.01, 'Payment amount must be greater than zero'],
    },
    currency: {
      type: String,
      default: 'USD',
      immutable: true,
    },
    paymentMethod: {
      type: String,
      enum: ['Bank Transfer (BACS / CHAPS)', 'Direct Wire', 'Debit / Credit Card (Manual Terminal)', 'Cash', 'Cheque', 'Other'],
      default: 'Bank Transfer (BACS / CHAPS)',
    },
    transactionReference: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    recordedBy: {
      type: String,
      default: 'Administrator',
    },
    receivedDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const PaymentRecord = mongoose.model('PaymentRecord', paymentRecordSchema);
