const express = require('express');
const router = express.Router();

const {
  createCoupon,
  getCoupons,
  deleteCoupon,
  deleteInactiveCoupons,
  validateCoupon,
} = require('../controllers/couponController');

const {
  protect,
  admin,
} = require('../middleware/authMiddleware');

// Admin: create a coupon
router.post('/', protect, admin, createCoupon);

// Admin: get all coupons
router.get('/', protect, admin, getCoupons);

// Admin: remove old inactive coupons
router.delete(
  '/inactive',
  protect,
  admin,
  deleteInactiveCoupons
);

// Admin: permanently delete a coupon
router.delete(
  '/:id',
  protect,
  admin,
  deleteCoupon
);

// Customer: validate a coupon at checkout
router.post('/validate', protect, validateCoupon);

module.exports = router;