const express = require('express');
const router = express.Router();
const {
  initiatePayment,
  verifyPayment,
  getPaymentById,
  paymentSuccess,
  paymentCancel
} = require('../controllers/paymentController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validation');
const {
  initiatePaymentSchema
} = require('../validators');

/**
 * @route   POST /api/payments/initiate
 * @desc    Initiate payment for an order
 * @access  Private
 */
router.post(
  '/initiate',
  auth,
  validate(initiatePaymentSchema),
  initiatePayment
);

/**
 * @route   GET /api/payments/verify/:transactionId
 * @desc    Verify payment status
 * @access  Private
 */
router.get(
  '/verify/:transactionId',
  auth,
  verifyPayment
);

/**
 * @route   GET /api/payments/success
 * @desc    Payment success redirect (from Stripe Checkout)
 * @access  Public
 */
router.get('/success', paymentSuccess);

/**
 * @route   GET /api/payments/cancel
 * @desc    Payment cancel redirect (from Stripe Checkout)
 * @access  Public
 */
router.get('/cancel', paymentCancel);

/**
 * @route   GET /api/payments/:id
 * @desc    Get payment by ID
 * @access  Private
 */
router.get(
  '/:id',
  auth,
  getPaymentById
);

module.exports = router;




const {
  initiatePayment,
  verifyPayment,
  getPaymentById,
  paymentSuccess,
  paymentCancel
} = require('../controllers/paymentController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validation');
const {
  initiatePaymentSchema
} = require('../validators');

/**
 * @route   POST /api/payments/initiate
 * @desc    Initiate payment for an order
 * @access  Private
 */
router.post(
  '/initiate',
  auth,
  validate(initiatePaymentSchema),
  initiatePayment
);

/**
 * @route   GET /api/payments/verify/:transactionId
 * @desc    Verify payment status
 * @access  Private
 */
router.get(
  '/verify/:transactionId',
  auth,
  verifyPayment
);

/**
 * @route   GET /api/payments/success
 * @desc    Payment success redirect (from Stripe Checkout)
 * @access  Public
 */
router.get('/success', paymentSuccess);

/**
 * @route   GET /api/payments/cancel
 * @desc    Payment cancel redirect (from Stripe Checkout)
 * @access  Public
 */
router.get('/cancel', paymentCancel);

/**
 * @route   GET /api/payments/:id
 * @desc    Get payment by ID
 * @access  Private
 */
router.get(
  '/:id',
  auth,
  getPaymentById
);

module.exports = router;



