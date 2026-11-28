import mongoose from 'mongoose';

const specificationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Detailed description is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price in USD ($) is required'],
      min: [0, 'Price cannot be negative'],
    },
    promotionalPrice: {
      type: Number,
      default: null,
      validate: {
        validator: function (val) {
          return val === null || val === undefined || val < this.price;
        },
        message: 'Promotional price must be less than regular price',
      },
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
      index: true,
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length > 0,
        message: 'At least one product image is required',
      },
    },
    specifications: {
      type: [specificationSchema],
      default: [],
    },
    availabilityStatus: {
      type: String,
      enum: ['in_stock', 'built_to_order', 'pre_order', 'out_of_stock'],
      default: 'built_to_order',
    },
    stock: {
      type: Number,
      default: 10,
      min: 0,
    },
    trackStock: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for effective price (promotional price if set, otherwise regular price)
productSchema.virtual('effectivePrice').get(function () {
  return this.promotionalPrice !== null && this.promotionalPrice !== undefined && this.promotionalPrice > 0
    ? this.promotionalPrice
    : this.price;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

export const Product = mongoose.model('Product', productSchema);
