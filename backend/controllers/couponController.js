const Coupon = require('../models/Coupon');
const mongoose = require('mongoose');

// Create a new coupon
const createCoupon = async (req, res) => {
  try {
    const { code, discountType, discountValue, expiresAt } = req.body;

    const normalizedCode =
      typeof code === 'string'
        ? code.trim().toUpperCase()
        : '';

    const value = Number(discountValue);

    if (!normalizedCode) {
      return res.status(400).json({
        message: 'Coupon code is required',
      });
    }

    if (!['percentage', 'flat'].includes(discountType)) {
      return res.status(400).json({
        message: 'Invalid discount type',
      });
    }

    if (!Number.isFinite(value) || value <= 0) {
      return res.status(400).json({
        message: 'Discount value must be greater than zero',
      });
    }

    if (discountType === 'percentage' && value > 100) {
      return res.status(400).json({
        message: 'Percentage discount cannot exceed 100%',
      });
    }

    // Check expiry date
    let expiryDate;

    if (expiresAt) {
      // Date-only values remain valid until the end of
      // the selected date in Indian Standard Time.
      expiryDate = /^\d{4}-\d{2}-\d{2}$/.test(expiresAt)
        ? new Date(`${expiresAt}T23:59:59.999+05:30`)
        : new Date(expiresAt);

      if (Number.isNaN(expiryDate.getTime())) {
        return res.status(400).json({
          message: 'Invalid expiry date',
        });
      }

      if (expiryDate <= new Date()) {
        return res.status(400).json({
          message: 'Expiry must be in the future',
        });
      }
    }

    // Check for duplicate coupon code
    const existing = await Coupon.findOne({
      code: normalizedCode,
    });

    if (existing) {
      return res.status(400).json({
        message: 'Coupon code already exists',
      });
    }

    const coupon = await Coupon.create({
      code: normalizedCode,
      discountType,
      discountValue: value,
      expiresAt: expiryDate,
      isActive: true,
    });

    res.status(201).json(coupon);

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: 'Coupon code already exists',
      });
    }

    res.status(500).json({
      message: error.message,
    });
  }
};

// Get all coupons
const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({
      createdAt: -1,
    });

    res.json(coupons);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Permanently delete a coupon
// DELETE /api/coupons/:id
const deleteCoupon = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid coupon ID',
      });
    }

    const coupon = await Coupon.findByIdAndDelete(
      req.params.id
    );

    if (!coupon) {
      return res.status(404).json({
        message: 'Coupon not found',
      });
    }

    res.json({
      message: 'Coupon deleted successfully',
      couponId: coupon._id,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Permanently remove old inactive coupons
// DELETE /api/coupons/inactive
const deleteInactiveCoupons = async (req, res) => {
  try {
    const result = await Coupon.deleteMany({
      isActive: false,
    });

    res.json({
      message: 'Old inactive coupons removed successfully',
      deletedCount: result.deletedCount,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Validate coupon at checkout
const validateCoupon = async (req, res) => {
  try {
    const { code } = req.body;

    if (typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({
        message: 'Enter a coupon code',
      });
    }

    const coupon = await Coupon.findOne({
      code: code.trim().toUpperCase(),
    });

    if (!coupon) {
      return res.status(404).json({
        message: 'Invalid coupon code',
      });
    }

    // Keep this check for old inactive coupons
    if (!coupon.isActive) {
      return res.status(400).json({
        message: 'This coupon is no longer active',
      });
    }

    if (coupon.expiresAt && coupon.expiresAt <= new Date()) {
      return res.status(400).json({
        message: 'This coupon has expired',
      });
    }

    res.json({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createCoupon,
  getCoupons,
  deleteCoupon,
  deleteInactiveCoupons,
  validateCoupon,
};