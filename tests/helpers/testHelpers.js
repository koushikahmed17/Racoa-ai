/**
 * Test Helpers
 * Utility functions for integration tests
 */

const request = require('supertest');
const app = require('./testApp');
const JWTUtil = require('../../src/utils/jwt');

/**
 * Create authenticated request with JWT token
 * @param {string} userId - User ID
 * @param {string} role - User role (default: 'USER')
 * @returns {Object} SuperTest request with Authorization header
 */
function authenticatedRequest(userId = 'test-user-id', role = 'USER') {
  const token = JWTUtil.generateToken({ id: userId, role });
  return request(app).set('Authorization', `Bearer ${token}`);
}

/**
 * Create admin authenticated request
 * @param {string} userId - Admin user ID
 * @returns {Object} SuperTest request with Authorization header
 */
function adminRequest(userId = 'admin-user-id') {
  return authenticatedRequest(userId, 'ADMIN');
}

/**
 * Create unauthenticated request
 * @returns {Object} SuperTest request
 */
function unauthenticatedRequest() {
  return request(app);
}

module.exports = {
  authenticatedRequest,
  adminRequest,
  unauthenticatedRequest
};

