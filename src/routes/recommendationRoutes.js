const express = require('express');
const router = express.Router();
const {
  getRecommendedProducts,
  getRecommendedProductsWithCategories,
  getRelatedProducts,
  getPopularProducts,
  getNewArrivals,
  getCategoryProductCount,
  warmUpCache,
  invalidateCache
} = require('../controllers/recommendationController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// Public routes
/**
 * @route   GET /api/recommendations/products/:categoryId
 * @desc    Get recommended products for a category (includes descendants)
 * @access  Public
 */
router.get('/products/:categoryId', getRecommendedProducts);

/**
 * @route   GET /api/recommendations/products/:categoryId/detailed
 * @desc    Get recommended products with category details
 * @access  Public
 */
router.get('/products/:categoryId/detailed', getRecommendedProductsWithCategories);

/**
 * @route   GET /api/recommendations/related/:categoryId
 * @desc    Get related products from sibling categories
 * @access  Public
 */
router.get('/related/:categoryId', getRelatedProducts);

/**
 * @route   GET /api/recommendations/popular/:categoryId
 * @desc    Get popular products from category tree
 * @access  Public
 */
router.get('/popular/:categoryId', getPopularProducts);

/**
 * @route   GET /api/recommendations/new/:categoryId
 * @desc    Get new arrivals from category tree
 * @access  Public
 */
router.get('/new/:categoryId', getNewArrivals);

/**
 * @route   GET /api/recommendations/count/:categoryId
 * @desc    Get product count for category tree
 * @access  Public
 */
router.get('/count/:categoryId', getCategoryProductCount);

// Admin routes
/**
 * @route   POST /api/recommendations/cache/warmup
 * @desc    Warm up recommendation cache
 * @access  Admin
 */
router.post(
  '/cache/warmup',
  auth,
  adminAuth,
  warmUpCache
);

/**
 * @route   POST /api/recommendations/cache/invalidate
 * @desc    Invalidate recommendation cache
 * @access  Admin
 */
router.post(
  '/cache/invalidate',
  auth,
  adminAuth,
  invalidateCache
);

module.exports = router;






