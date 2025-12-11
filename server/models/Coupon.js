const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  discount: {
    type: String,
    required: true
  },
  storeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  storeName: {
    type: String,
    required: true
  },
  redirectLink: {
    type: String,
    required: true
  },
  expiryDate: {
    type: Date,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  usageCount: {
    type: Number,
    default: 0
  },
  totalCouponsIssued: {
    type: Number,
    required: true,
    default: 0
  },
  minimumPrice: {
    type: Number,
    required: true,
    default: 0
  },
  category: {
    type: String,
    required: false,
    trim: true,
    default: 'Other',
    enum: [
      'Clothing',
      'Footwear',
      'Electronics',
      'Food & Beverages',
      'Beauty & Personal Care',
      'Home & Kitchen',
      'Sports & Outdoors',
      'Books & Media',
      'Toys & Games',
      'Health & Wellness',
      'Automotive',
      'Travel & Tourism',
      'Fashion Accessories',
      'Jewelry',
      'Furniture',
      'Pet Supplies',
      'Office Supplies',
      'Gifts & Flowers',
      'Entertainment',
      'Other'
    ]
  },
  usedBy: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    usedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

couponSchema.index({ code: 1 });
couponSchema.index({ storeId: 1 });
couponSchema.index({ expiryDate: 1 });

module.exports = mongoose.model('Coupon', couponSchema);






