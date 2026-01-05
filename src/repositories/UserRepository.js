const BaseRepository = require('./BaseRepository');
const { prisma } = require('../config/database');
const User = require('../core/entities/User');

/**
 * User Repository
 * Handles all database operations for User entity
 */
class UserRepository extends BaseRepository {
  constructor() {
    super(prisma, prisma.user);
  }

  /**
   * Create a new user
   * @param {Object} userData - User data (name, email, password, role)
   * @returns {Promise<User>} Created user entity
   */
  async createUser(userData) {
    const user = await this.create({
      name: userData.name,
      email: userData.email,
      password: userData.password,
      role: userData.role || 'USER'
    });

    return new User(user);
  }

  /**
   * Find user by email
   * @param {string} email - User email
   * @returns {Promise<User|null>} User entity or null
   */
  async findByEmail(email) {
    const user = await this.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      return null;
    }

    return new User(user);
  }

  /**
   * Find user by ID
   * @param {string} id - User ID
   * @param {boolean} excludePassword - Whether to exclude password (default: true)
   * @returns {Promise<User|null>} User entity or null
   */
  async findById(id, excludePassword = true) {
    const options = excludePassword ? {
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    } : {};

    const user = await super.findById(id, options);
    
    if (!user) {
      return null;
    }

    return new User(user);
  }

  /**
   * Get user's orders
   * @param {string} userId - User ID
   * @param {Object} options - Query options (skip, take, orderBy)
   * @returns {Promise<Array>} Array of orders
   */
  async getUserOrders(userId, options = {}) {
    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        orderItems: {
          include: {
            product: true
          }
        },
        payment: true
      },
      orderBy: { createdAt: 'desc' },
      ...options
    });

    return orders;
  }

  /**
   * Get user's payments
   * @param {string} userId - User ID
   * @param {Object} options - Query options (skip, take, orderBy)
   * @returns {Promise<Array>} Array of payments
   */
  async getUserPayments(userId, options = {}) {
    const payments = await prisma.payment.findMany({
      where: { userId },
      include: {
        order: {
          include: {
            orderItems: {
              include: {
                product: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      ...options
    });

    return payments;
  }

  /**
   * Check if user email exists
   * @param {string} email - Email to check
   * @returns {Promise<boolean>} True if exists
   */
  async emailExists(email) {
    return await this.exists({ email: email.toLowerCase() });
  }

  /**
   * Update user
   * @param {string} id - User ID
   * @param {Object} data - Update data
   * @returns {Promise<User>} Updated user entity
   */
  async updateUser(id, data) {
    const user = await this.update(id, data);
    return new User(user);
  }

  /**
   * Delete user
   * @param {string} id - User ID
   * @returns {Promise<User>} Deleted user entity
   */
  async deleteUser(id) {
    const user = await this.delete(id);
    return new User(user);
  }

  /**
   * Get all users (admin only)
   * @param {Object} options - Query options
   * @returns {Promise<Array<User>>} Array of user entities
   */
  async getAllUsers(options = {}) {
    const users = await this.findAll({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true
      },
      ...options
    });

    return users.map(user => new User(user));
  }
}

module.exports = UserRepository;








