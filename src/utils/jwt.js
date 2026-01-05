const jwt = require('jsonwebtoken');

/**
 * JWT utility for token generation and verification
 */
class JWTUtil {
  /**
   * Generate JWT token
   * @param {Object} payload - Data to encode in token
   * @param {string} secret - JWT secret
   * @param {string} expiresIn - Token expiration time (default: 30d)
   * @returns {string} JWT token
   */
  static generateToken(payload, secret, expiresIn = '30d') {
    return jwt.sign(payload, secret, { expiresIn });
  }

  /**
   * Verify JWT token
   * @param {string} token - JWT token to verify
   * @param {string} secret - JWT secret
   * @returns {Object} Decoded token payload
   */
  static verifyToken(token, secret) {
    return jwt.verify(token, secret);
  }

  /**
   * Decode JWT token without verification
   * @param {string} token - JWT token to decode
   * @returns {Object} Decoded token payload
   */
  static decodeToken(token) {
    return jwt.decode(token);
  }
}

module.exports = JWTUtil;








