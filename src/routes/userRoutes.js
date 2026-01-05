const express = require('express');
const router = express.Router();
const {
  getProfile,
  getMyOrders,
  getMyPayments,
  updateProfile
} = require('../controllers/userController');
const auth = require('../middleware/auth');

/**
 * @route   GET /api/users/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', auth, getProfile);

/**
 * @route   PUT /api/users/me
 * @desc    Update current user profile
 * @access  Private
 */
router.put('/me', auth, updateProfile);

/**
 * @route   GET /api/users/me/orders
 * @desc    Get current user's orders
 * @access  Private
 */
router.get('/me/orders', auth, getMyOrders);

/**
 * @route   GET /api/users/me/payments
 * @desc    Get current user's payments
 * @access  Private
 */
router.get('/me/payments', auth, getMyPayments);

module.exports = router;








