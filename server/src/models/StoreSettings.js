import mongoose from 'mongoose';

const storeSettingsSchema = new mongoose.Schema(
  {
    // Store Identity
    storeName: {
      type: String,
      default: 'TinyHome Luxury Living',
      trim: true,
    },
    storeTagline: {
      type: String,
      default: 'Architect-Designed Sustainable Modular Homes & Luxury Retreats',
      trim: true,
    },
    storeLogo: {
      type: String,
      default: '',
    },
    storeFavicon: {
      type: String,
      default: '',
    },
    brandPrimaryColor: {
      type: String,
      default: '#0f766e', // Elegant deep emerald / teal
    },

    // Currency Settings (strictly GBP)
    currencyCode: {
      type: String,
      default: 'USD',
      immutable: true, // Fixed to GBP
    },
    currencySymbol: {
      type: String,
      default: '$',
      immutable: true, // Fixed to £
    },

    // Financial Configuration (4 Payment Options)
    option1Percentage: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
      default: 10, // Option 1 default 10%
    },
    option2Percentage: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
      default: 15, // Option 2 default 15%
    },
    defaultDepositPercentage: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
      default: 65, // Option 3 default 65%
    },
    fullPaymentPercentage: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
      default: 100, // Option 4 default 100%
    },
    allowPartialPayment: {
      type: Boolean,
      default: true,
    },
    requireFullPaymentOnly: {
      type: Boolean,
      default: false,
    },
    standardDeliveryFee: {
      type: Number,
      default: 250, // Delivery fee in USD ($)
      min: 0,
    },

    // Email Notifications Configuration
    adminNotificationEmail: {
      type: String,
      default: 'admin@tinyhome.co.uk',
      trim: true,
    },
    sendCustomerOrderAcknowledgement: {
      type: Boolean,
      default: true,
    },

    // Contact Information
    contactEmail: {
      type: String,
      default: 'hello@tinyhome.co.uk',
      trim: true,
    },
    phoneNumber: {
      type: String,
      default: '+44 20 7946 0912',
      trim: true,
    },
    whatsappNumber: {
      type: String,
      default: '+447946091200',
      trim: true,
    },
    storeAddress: {
      type: String,
      default: 'United States Architecture Studio, 350 Fifth Avenue, New York, NY 10118, United States',
      trim: true,
    },

    // Social Media Links
    socialLinks: {
      instagram: { type: String, default: 'https://instagram.com/tinyhome' },
      facebook: { type: String, default: 'https://facebook.com/tinyhome' },
      twitter: { type: String, default: 'https://twitter.com/tinyhome' },
      linkedin: { type: String, default: 'https://linkedin.com/company/tinyhome' },
    },

    // Legal & Editorial Content
    aboutUs: {
      type: String,
      default: 'TinyHome Living crafts bespoke, energy-efficient micro-dwellings, luxury garden studios, and eco-retreats handcrafted in the United States. We blend minimalist elegance with United States engineering excellence.',
    },
    termsAndConditions: {
      type: String,
      default: 'Orders submitted via this website represent reservation requests. No automated payment is taken online. Our design and logistics team will contact you to confirm site access, specifications, and arrange structured payment schedules.',
    },
    privacyPolicy: {
      type: String,
      default: 'We strictly protect customer privacy. Personal and order information submitted is strictly utilized to process requests, arrange delivery, and fulfill manufacturing agreements.',
    },
  },
  {
    timestamps: true,
  }
);

export const StoreSettings = mongoose.model('StoreSettings', storeSettingsSchema);
