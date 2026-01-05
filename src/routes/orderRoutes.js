const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder
} = require('../controllers/orderController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validation');
const {
  createOrderSchema,
  orderQuerySchema
} = require('../validators');

/**
 * @route   POST /api/orders
 * @desc    Create a new order
 * @access  Private
 */
router.post(
  '/',
  auth,
  validate(createOrderSchema),
  createOrder
);

/**
 * @route   GET /api/orders
 * @desc    Get my orders
 * @access  Private
 */
router.get(
  '/',
  auth,
  validate(orderQuerySchema, 'query'),
  getMyOrders
);

/**
 * @route   GET /api/orders/:id
 * @desc    Get order by ID
 * @access  Private
 */
router.get(
  '/:id',
  auth,
  getOrderById
);

/**
 * @route   PATCH /api/orders/:id/cancel
 * @desc    Cancel an order
 * @access  Private
 */
router.patch(
  '/:id/cancel',
  auth,
  cancelOrder
);

module.exports = router;



const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder
} = require('../controllers/orderController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validation');
const {
  createOrderSchema,
  orderQuerySchema
} = require('../validators');

/**
 * @route   POST /api/orders
 * @desc    Create a new order
 * @access  Private
 */
router.post(
  '/',
  auth,
  validate(createOrderSchema),
  createOrder
);

/**
 * @route   GET /api/orders
 * @desc    Get my orders
 * @access  Private
 */
router.get(
  '/',
  auth,
  validate(orderQuerySchema, 'query'),
  getMyOrders
);

/**
 * @route   GET /api/orders/:id
 * @desc    Get order by ID
 * @access  Private
 */
router.get(
  '/:id',
  auth,
  getOrderById
);

/**
 * @route   PATCH /api/orders/:id/cancel
 * @desc    Cancel an order
 * @access  Private
 */
router.patch(
  '/:id/cancel',
  auth,
  cancelOrder
);

module.exports = router;




