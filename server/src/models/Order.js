import mongoose from 'mongoose';

export const ORDER_STATUSES = [
  'New Request',
  'Request Viewed',
  'Customer Contacted',
  'Awaiting Payment',
  'Deposit Received',
  'Fully Paid',
  'Preparing Order',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const customerSnapshotSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    email: { type: String, required: true },
    country: { type: String, required: true, default: 'United States' },
    city: { type: String, required: true },
    neighborhood: { type: String, required: true },
    deliveryAddress: { type: String, required: true },
    additionalComments: { type: String, default: '' },
  },
  { _id: false }
);

const productSnapshotSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    image: { type: String, default: '' },
    categoryName: { type: String, default: '' },
    sku: { type: String, default: '' },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ORDER_STATUSES,
      required: true,
    },
    changedBy: { type: String, default: 'System' },
    timestamp: { type: Date, default: Date.now },
    comment: { type: String, default: '' },
  },
  { _id: false }
);

const internalNoteSchema = new mongoose.Schema(
  {
    note: { type: String, required: true },
    author: { type: String, default: 'Admin' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderReference: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
    },

    customer: {
      type: customerSnapshotSchema,
      required: true,
    },

    product: {
      type: productSnapshotSchema,
      required: true,
    },

    // Snapshot of financial amounts at submission time (strictly GBP £)
    currency: {
      type: String,
      default: 'USD',
      immutable: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    productTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryFee: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Customer Payment Preference snapshot
    paymentPreference: {
      type: String,
      enum: ['option_1', 'option_2', 'option_3', 'option_4', 'full_payment', 'partial_deposit'],
      required: true,
      default: 'option_3',
    },
    depositPercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    expectedInitialPayment: {
      type: Number,
      required: true,
      min: 0,
    },
    expectedRemainingBalance: {
      type: Number,
      required: true,
      min: 0,
    },

    // Actual manually confirmed financial accounting
    actualPaidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    actualRemainingBalance: {
      type: Number,
      required: true,
      min: 0,
    },

    // Status management
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'New Request',
      index: true,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    internalNotes: {
      type: [internalNoteSchema],
      default: [],
    },

    // Email notification state & retry
    emailStatus: {
      type: String,
      enum: ['pending', 'sent', 'failed'],
      default: 'pending',
    },
    emailRetryCount: {
      type: Number,
      default: 0,
    },
    emailLastError: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to ensure actualRemainingBalance is initialized accurately
orderSchema.pre('validate', function (next) {
  if (this.isNew && (this.actualRemainingBalance === undefined || this.actualRemainingBalance === null)) {
    this.actualRemainingBalance = this.totalAmount;
  }
  next();
});

export const Order = mongoose.model('Order', orderSchema);
