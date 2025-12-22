const express = require('express');
const Wishlist = require('../models/Wishlist');
const Coupon = require('../models/Coupon');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get user's wishlist
router.get('/', auth, async (req, res) => {
  try {
    const wishlistItems = await Wishlist.find({ userId: req.user._id })
      .populate('couponId')
      .sort({ createdAt: -1 });

    // Filter out null coupons (if coupon was deleted)
    const validWishlistItems = wishlistItems.filter(item => item.couponId);
    
    res.json(validWishlistItems.map(item => item.couponId));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add coupon to wishlist
router.post('/:couponId', auth, async (req, res) => {
  try {
    const { couponId } = req.params;
    const userId = req.user._id;

    // Check if coupon exists
    const coupon = await Coupon.findById(couponId);
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    // Check if already in wishlist
    const existing = await Wishlist.findOne({ userId, couponId });
    if (existing) {
      return res.status(400).json({ message: 'Coupon already in wishlist' });
    }

    // Add to wishlist
    const wishlistItem = new Wishlist({ userId, couponId });
    await wishlistItem.save();

    res.status(201).json({ message: 'Coupon added to wishlist', wishlistItem });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Coupon already in wishlist' });
    }
    res.status(500).json({ message: error.message });
  }
});

// Remove coupon from wishlist
router.delete('/:couponId', auth, async (req, res) => {
  try {
    const { couponId } = req.params;
    const userId = req.user._id;

    const wishlistItem = await Wishlist.findOneAndDelete({ userId, couponId });
    
    if (!wishlistItem) {
      return res.status(404).json({ message: 'Coupon not found in wishlist' });
    }

    res.json({ message: 'Coupon removed from wishlist' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Check if coupon is in wishlist
router.get('/check/:couponId', auth, async (req, res) => {
  try {
    const { couponId } = req.params;
    const userId = req.user._id;

    const wishlistItem = await Wishlist.findOne({ userId, couponId });
    res.json({ inWishlist: !!wishlistItem });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;







