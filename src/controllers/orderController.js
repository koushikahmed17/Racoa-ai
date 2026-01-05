const OrderService = require('../services/orderService');
const OrderResponseDTO = require('../dto/response/OrderResponseDTO');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');

const orderService = new OrderService();

/**
 * Create a new order
 * @route POST /api/orders
 * @access Private
 */
const createOrder = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { items } = req.body;

  const order = await orderService.createOrder(userId, items);
  const orderResponse = OrderResponseDTO.fromEntity(order);

  ApiResponse.created(res, orderResponse.toObject(), 'Order created successfully');
});

/**
 * Get my orders
 * @route GET /api/orders
 * @access Private
 */
const getMyOrders = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { page, limit } = req.query;

  const result = await orderService.getMyOrders(userId, {
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 20
  });

  const ordersResponse = OrderResponseDTO.fromEntities(result.orders);

  ApiResponse.success(res, 200, {
    orders: ordersResponse.map(order => order.toObject()),
    pagination: result.pagination
  }, 'Orders retrieved successfully');
});

/**
 * Get order by ID
 * @route GET /api/orders/:id
 * @access Private
 */
const getOrderById = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const order = await orderService.getOrderDetails(userId, id);
  const orderResponse = OrderResponseDTO.fromEntity(order);

  ApiResponse.success(res, 200, orderResponse.toObject(), 'Order retrieved successfully');
});

/**
 * Cancel an order
 * @route PATCH /api/orders/:id/cancel
 * @access Private
 */
const cancelOrder = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const order = await orderService.cancelOrder(userId, id);
  const orderResponse = OrderResponseDTO.fromEntity(order);

  ApiResponse.success(res, 200, orderResponse.toObject(), 'Order canceled successfully');
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder
};



const OrderResponseDTO = require('../dto/response/OrderResponseDTO');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');

const orderService = new OrderService();

/**
 * Create a new order
 * @route POST /api/orders
 * @access Private
 */
const createOrder = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { items } = req.body;

  const order = await orderService.createOrder(userId, items);
  const orderResponse = OrderResponseDTO.fromEntity(order);

  ApiResponse.created(res, orderResponse.toObject(), 'Order created successfully');
});

/**
 * Get my orders
 * @route GET /api/orders
 * @access Private
 */
const getMyOrders = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { page, limit } = req.query;

  const result = await orderService.getMyOrders(userId, {
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 20
  });

  const ordersResponse = OrderResponseDTO.fromEntities(result.orders);

  ApiResponse.success(res, 200, {
    orders: ordersResponse.map(order => order.toObject()),
    pagination: result.pagination
  }, 'Orders retrieved successfully');
});

/**
 * Get order by ID
 * @route GET /api/orders/:id
 * @access Private
 */
const getOrderById = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const order = await orderService.getOrderDetails(userId, id);
  const orderResponse = OrderResponseDTO.fromEntity(order);

  ApiResponse.success(res, 200, orderResponse.toObject(), 'Order retrieved successfully');
});

/**
 * Cancel an order
 * @route PATCH /api/orders/:id/cancel
 * @access Private
 */
const cancelOrder = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const order = await orderService.cancelOrder(userId, id);
  const orderResponse = OrderResponseDTO.fromEntity(order);

  ApiResponse.success(res, 200, orderResponse.toObject(), 'Order canceled successfully');
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder
};




