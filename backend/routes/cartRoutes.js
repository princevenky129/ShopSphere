const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  mergeGuestCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

// All cart routes require login — no public access, no admin needed either
// (any logged-in user manages their own cart)
router.get('/', protect, getCart);
router.post('/', protect, addToCart);
router.post('/merge', protect, mergeGuestCart);
router.put('/:productId', protect, updateCartItem);
router.delete('/:productId', protect, removeFromCart);

module.exports = router;