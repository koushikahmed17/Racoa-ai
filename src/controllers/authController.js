const AuthService = require('../services/authService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');
const UserResponseDTO = require('../dto/response/UserResponseDTO');

const authService = new AuthService();

/**
 * Register a new user
 * @route POST /api/auth/register
 * @access Public
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const result = await authService.register({ name, email, password });

  const userResponse = UserResponseDTO.fromObject(result.user);

  ApiResponse.created(res, {
    user: userResponse.toObject(),
    token: result.token
  }, 'User registered successfully');
});

/**
 * Login user
 * @route POST /api/auth/login
 * @access Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.login({ email, password });

  const userResponse = UserResponseDTO.fromObject(result.user);

  ApiResponse.success(res, 200, {
    user: userResponse.toObject(),
    token: result.token
  }, 'Login successful');
});

module.exports = {
  register,
  login
};








