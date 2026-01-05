const UserRepository = require('../repositories/UserRepository');
const EncryptionUtil = require('../utils/encryption');
const JWTUtil = require('../utils/jwt');
const ApiError = require('../utils/apiError');
const { env } = require('../config/env');

/**
 * Authentication Service
 * Handles user authentication business logic
 */
class AuthService {
  constructor() {
    this.userRepository = new UserRepository();
  }

  /**
   * Register a new user
   * @param {Object} userData - User registration data (name, email, password)
   * @returns {Promise<Object>} User and token
   */
  async register(userData) {
    // Check if email already exists
    const existingUser = await this.userRepository.findByEmail(userData.email);
    
    if (existingUser) {
      throw ApiError.conflict('Email already registered');
    }

    // Hash password
    const hashedPassword = await EncryptionUtil.hashPassword(userData.password);

    // Create user
    const user = await this.userRepository.createUser({
      name: userData.name,
      email: userData.email.toLowerCase(),
      password: hashedPassword,
      role: 'USER'
    });

    // Generate JWT token
    const token = JWTUtil.generateToken(
      { userId: user.id, email: user.getEmail(), role: user.role },
      env.JWT_SECRET,
      env.JWT_EXPIRES_IN
    );

    return {
      user: user.toJSON(),
      token
    };
  }

  /**
   * Login user
   * @param {Object} credentials - Login credentials (email, password)
   * @returns {Promise<Object>} User and token
   */
  async login(credentials) {
    // Find user by email
    const user = await this.userRepository.findByEmail(credentials.email);

    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    // Get user with password for verification
    const userWithPassword = await this.userRepository.findById(user.id, false);

    // Verify password
    const isPasswordValid = await EncryptionUtil.comparePassword(
      credentials.password,
      userWithPassword.password
    );

    if (!isPasswordValid) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    // Generate JWT token
    const token = JWTUtil.generateToken(
      { userId: user.id, email: user.getEmail(), role: user.role },
      env.JWT_SECRET,
      env.JWT_EXPIRES_IN
    );

    return {
      user: user.toJSON(),
      token
    };
  }

  /**
   * Verify token and get user
   * @param {string} token - JWT token
   * @returns {Promise<Object>} User data
   */
  async verifyToken(token) {
    try {
      const decoded = JWTUtil.verifyToken(token, env.JWT_SECRET);
      
      const user = await this.userRepository.findById(decoded.userId);
      
      if (!user) {
        throw ApiError.unauthorized('User not found');
      }

      return user.toJSON();
    } catch (error) {
      throw ApiError.unauthorized('Invalid or expired token');
    }
  }
}

module.exports = AuthService;








