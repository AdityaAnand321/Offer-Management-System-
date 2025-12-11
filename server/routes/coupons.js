const express = require('express');
const Coupon = require('../models/Coupon');
const { auth, requireStore, requireUser } = require('../middleware/auth');

const router = express.Router();

// Get all active coupons (for users)
router.get('/active', async (req, res) => {
  try {
    const coupons = await Coupon.find({
      isActive: true,
      expiryDate: { $gte: new Date() }
    }).sort({ createdAt: -1 });

    res.json(coupons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all coupons for a store
router.get('/store', auth, requireStore, async (req, res) => {
  try {
    const coupons = await Coupon.find({ storeId: req.user._id }).sort({ createdAt: -1 });
    res.json(coupons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single coupon
router.get('/:id', async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    res.json(coupon);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create coupon (store only)
router.post('/', auth, requireStore, async (req, res) => {
  try {
    const { code, title, description, discount, redirectLink, expiryDate, totalCouponsIssued, minimumPrice, category } = req.body;

    if (!code || !title || !discount || !redirectLink || !expiryDate || minimumPrice === undefined || totalCouponsIssued === undefined) {
      return res.status(400).json({ message: 'Please provide all required fields including minimum price and total coupons issued' });
    }
    
    if (!category) {
      return res.status(400).json({ message: 'Category is required' });
    }

    if (Number(totalCouponsIssued) < 1) {
      return res.status(400).json({ message: 'Total coupons issued must be at least 1' });
    }

    if (Number(minimumPrice) < 0) {
      return res.status(400).json({ message: 'Minimum price cannot be negative' });
    }

    const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (existingCoupon) {
      return res.status(400).json({ message: 'Coupon code already exists' });
    }

    const coupon = new Coupon({
      code: code.toUpperCase(),
      title,
      description,
      discount,
      storeId: req.user._id,
      storeName: req.user.name,
      redirectLink,
      expiryDate: new Date(expiryDate),
      totalCouponsIssued: Number(totalCouponsIssued) || 0,
      minimumPrice: Number(minimumPrice) || 0,
      category: category
    });

    await coupon.save();
    res.status(201).json(coupon);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update coupon (store only)
router.put('/:id', auth, requireStore, async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    if (coupon.storeId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this coupon' });
    }

    const { code, title, description, discount, redirectLink, expiryDate, isActive, totalCouponsIssued, minimumPrice, category } = req.body;

    if (code && code.toUpperCase() !== coupon.code) {
      const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
      if (existingCoupon) {
        return res.status(400).json({ message: 'Coupon code already exists' });
      }
      coupon.code = code.toUpperCase();
    }

    if (title) coupon.title = title;
    if (description !== undefined) coupon.description = description;
    if (discount) coupon.discount = discount;
    if (redirectLink) coupon.redirectLink = redirectLink;
    if (expiryDate) coupon.expiryDate = new Date(expiryDate);
    if (isActive !== undefined) coupon.isActive = isActive;
    if (totalCouponsIssued !== undefined) {
      if (Number(totalCouponsIssued) < 1) {
        return res.status(400).json({ message: 'Total coupons issued must be at least 1' });
      }
      coupon.totalCouponsIssued = Number(totalCouponsIssued) || 0;
    }
    if (minimumPrice !== undefined) {
      if (Number(minimumPrice) < 0) {
        return res.status(400).json({ message: 'Minimum price cannot be negative' });
      }
      coupon.minimumPrice = Number(minimumPrice) || 0;
    }
    if (category) coupon.category = category;

    await coupon.save();
    res.json(coupon);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete coupon (store only)
router.delete('/:id', auth, requireStore, async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    if (coupon.storeId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this coupon' });
    }

    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ message: 'Coupon deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Mark coupon as used (user only)
router.post('/:id/use', auth, requireUser, async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    if (!coupon.isActive || new Date(coupon.expiryDate) < new Date()) {
      return res.status(400).json({ message: 'Coupon is expired or inactive' });
    }

    if (coupon.totalCouponsIssued && coupon.usageCount >= coupon.totalCouponsIssued) {
      return res.status(400).json({ message: 'Coupon usage limit reached' });
    }

    // Check if user already used this coupon
    const alreadyUsed = coupon.usedBy.some(
      usage => usage.userId.toString() === req.user._id.toString()
    );

    if (alreadyUsed) {
      return res.status(400).json({ message: 'You have already used this coupon' });
    }

    coupon.usedBy.push({
      userId: req.user._id,
      usedAt: new Date()
    });
    coupon.usageCount += 1;

    // Save without strict validation to avoid issues with existing coupons
    await coupon.save({ validateBeforeSave: false });
    res.json({ message: 'Coupon marked as used', coupon });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;



