const UserService = require('../services/userService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');
const UserResponseDTO = require('../dto/response/UserResponseDTO');

const userService = new UserService();

/**
 * Get current user profile
 * @route GET /api/users/me
 * @access Private
 */
const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.user.id);

  const userResponse = UserResponseDTO.fromObject(user);

  ApiResponse.success(res, 200, userResponse.toObject(), 'Profile retrieved successfully');
});

/**
 * Get current user's orders
 * @route GET /api/users/me/orders
 * @access Private
 */
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await userService.getUserOrders(req.user.id);

  ApiResponse.success(res, 200, orders, 'Orders retrieved successfully');
});

/**
 * Get current user's payments
 * @route GET /api/users/me/payments
 * @access Private
 */
const getMyPayments = asyncHandler(async (req, res) => {
  const payments = await userService.getUserPayments(req.user.id);

  ApiResponse.success(res, 200, payments, 'Payments retrieved successfully');
});

/**
 * Update current user profile
 * @route PUT /api/users/me
 * @access Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { name } = req.body;

  const user = await userService.updateProfile(req.user.id, { name });

  const userResponse = UserResponseDTO.fromObject(user);

  ApiResponse.success(res, 200, userResponse.toObject(), 'Profile updated successfully');
});

module.exports = {
  getProfile,
  getMyOrders,
  getMyPayments,
  updateProfile
};








