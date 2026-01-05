const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const logger = require('../utils/logger');

/**
 * Global error handling middleware
 */
const errorHandler = (err, req, res, next) => {
  let error = err;

  // Log error
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method
  });

  // Handle Prisma errors
  if (err.code === 'P2002') {
    // Unique constraint violation
    const field = err.meta?.target?.[0] || 'field';
    error = ApiError.conflict(`${field} already exists`);
  } else if (err.code === 'P2025') {
    // Record not found
    error = ApiError.notFound('Resource not found');
  } else if (err.code?.startsWith('P')) {
    // Other Prisma errors - include the actual error message
    const prismaMessage = err.message || 'Database operation failed';
    logger.error('Prisma Error:', {
      code: err.code,
      message: prismaMessage,
      meta: err.meta
    });
    error = ApiError.badRequest(`Database operation failed: ${prismaMessage}`);
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = ApiError.unauthorized('Invalid token');
  } else if (err.name === 'TokenExpiredError') {
    error = ApiError.unauthorized('Token expired');
  }

  // Handle validation errors
  if (err.name === 'ValidationError') {
    error = ApiError.badRequest(err.message);
  }

  // If it's not an operational error, treat it as internal server error
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal Server Error';
    error = new ApiError(statusCode, message, false);
  }

  // Send error response
  return ApiResponse.error(
    res,
    error.statusCode,
    error.message,
    error.errors
  );
};

module.exports = errorHandler;







const logger = require('../utils/logger');

/**
 * Global error handling middleware
 */
const errorHandler = (err, req, res, next) => {
  let error = err;

  // Log error
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method
  });

  // Handle Prisma errors
  if (err.code === 'P2002') {
    // Unique constraint violation
    const field = err.meta?.target?.[0] || 'field';
    error = ApiError.conflict(`${field} already exists`);
  } else if (err.code === 'P2025') {
    // Record not found
    error = ApiError.notFound('Resource not found');
  } else if (err.code?.startsWith('P')) {
    // Other Prisma errors - include the actual error message
    const prismaMessage = err.message || 'Database operation failed';
    logger.error('Prisma Error:', {
      code: err.code,
      message: prismaMessage,
      meta: err.meta
    });
    error = ApiError.badRequest(`Database operation failed: ${prismaMessage}`);
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = ApiError.unauthorized('Invalid token');
  } else if (err.name === 'TokenExpiredError') {
    error = ApiError.unauthorized('Token expired');
  }

  // Handle validation errors
  if (err.name === 'ValidationError') {
    error = ApiError.badRequest(err.message);
  }

  // If it's not an operational error, treat it as internal server error
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal Server Error';
    error = new ApiError(statusCode, message, false);
  }

  // Send error response
  return ApiResponse.error(
    res,
    error.statusCode,
    error.message,
    error.errors
  );
};

module.exports = errorHandler;






