const UserRepository = require('../repositories/UserRepository');
const ApiError = require('../utils/apiError');

/**
 * User Service
 * Handles user-related business logic
 */
class UserService {
  constructor() {
    this.userRepository = new UserRepository();
  }

  /**
   * Get user profile
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User profile
   */
  async getProfile(userId) {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    return user.toJSON();
  }

  /**
   * Get user's orders
   * @param {string} userId - User ID
   * @param {Object} options - Query options (pagination, filters)
   * @returns {Promise<Array>} User's orders
   */
  async getUserOrders(userId, options = {}) {
    // Verify user exists
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    // Get user's orders
    const orders = await this.userRepository.getUserOrders(userId, options);

    return orders;
  }

  /**
   * Get user's payments
   * @param {string} userId - User ID
   * @param {Object} options - Query options (pagination, filters)
   * @returns {Promise<Array>} User's payments
   */
  async getUserPayments(userId, options = {}) {
    // Verify user exists
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    // Get user's payments
    const payments = await this.userRepository.getUserPayments(userId, options);

    return payments;
  }

  /**
   * Update user profile
   * @param {string} userId - User ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated user
   */
  async updateProfile(userId, updateData) {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    // Only allow updating specific fields
    const allowedFields = ['name'];
    const dataToUpdate = {};

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        dataToUpdate[field] = updateData[field];
      }
    });

    const updatedUser = await this.userRepository.updateUser(userId, dataToUpdate);

    return updatedUser.toJSON();
  }

  /**
   * Get user by ID (with authorization check)
   * @param {string} requestingUserId - ID of user making the request
   * @param {string} targetUserId - ID of user to retrieve
   * @returns {Promise<Object>} User data
   */
  async getUserById(requestingUserId, targetUserId) {
    const requestingUser = await this.userRepository.findById(requestingUserId);

    if (!requestingUser) {
      throw ApiError.unauthorized('Unauthorized');
    }

    // Check if user can access target user's data
    if (!requestingUser.canAccessUserResource(targetUserId)) {
      throw ApiError.forbidden('Access denied');
    }

    const targetUser = await this.userRepository.findById(targetUserId);

    if (!targetUser) {
      throw ApiError.notFound('User not found');
    }

    return targetUser.toJSON();
  }
}

module.exports = UserService;








