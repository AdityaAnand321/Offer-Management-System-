const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  couponId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coupon',
    required: true
  }
}, {
  timestamps: true
});

// Ensure a user can only add a coupon to wishlist once
wishlistSchema.index({ userId: 1, couponId: 1 }, { unique: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);







