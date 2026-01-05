const JWTUtil = require('../utils/jwt');
const ApiError = require('../utils/apiError');
const asyncHandler = require('./asyncHandler');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * JWT Authentication middleware
 * Verifies JWT token and attaches user to request object
 */
const auth = asyncHandler(async (req, res, next) => {
  // Get token from header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw ApiError.unauthorized('No token provided');
  }

  const token = authHeader.substring(7);

  if (!token) {
    throw ApiError.unauthorized('No token provided');
  }

  try {
    // Verify token
    const decoded = JWTUtil.verifyToken(token, process.env.JWT_SECRET);

    // Fetch user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!user) {
      throw ApiError.unauthorized('User not found');
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      throw ApiError.unauthorized('Invalid token');
    }
    if (error.name === 'TokenExpiredError') {
      throw ApiError.unauthorized('Token expired');
    }
    throw error;
  }
});

module.exports = auth;








