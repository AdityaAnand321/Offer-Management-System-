const express = require('express');
const Coupon = require('../models/Coupon');
const { auth, requireStore } = require('../middleware/auth');

const router = express.Router();

// Get analytics for a store
router.get('/', auth, requireStore, async (req, res) => {
  try {
    const coupons = await Coupon.find({ storeId: req.user._id });

    const totalCoupons = coupons.length;
    const activeCoupons = coupons.filter(c => c.isActive && new Date(c.expiryDate) >= new Date()).length;
    const expiredCoupons = coupons.filter(c => new Date(c.expiryDate) < new Date()).length;
    const totalUsage = coupons.reduce((sum, c) => sum + c.usageCount, 0);

    const topCoupons = coupons
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, 10)
      .map(c => ({
        code: c.code,
        title: c.title,
        usageCount: c.usageCount,
        expiryDate: c.expiryDate
      }));

    const recentUsage = coupons
      .flatMap(c => c.usedBy.map(u => ({
        couponCode: c.code,
        couponTitle: c.title,
        usedAt: u.usedAt
      })))
      .sort((a, b) => new Date(b.usedAt) - new Date(a.usedAt))
      .slice(0, 20);

    res.json({
      overview: {
        totalCoupons,
        activeCoupons,
        expiredCoupons,
        totalUsage
      },
      topCoupons,
      recentUsage
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;









