const ApiError = require('../utils/apiError');
const asyncHandler = require('./asyncHandler');

/**
 * Admin authorization middleware
 * Must be used after auth middleware
 */
const adminAuth = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    throw ApiError.unauthorized('Authentication required');
  }

  if (req.user.role !== 'ADMIN') {
    throw ApiError.forbidden('Admin access required');
  }

  next();
});

module.exports = adminAuth;








