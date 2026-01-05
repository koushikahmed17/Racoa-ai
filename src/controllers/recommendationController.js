const ProductRecommendationService = require('../services/recommendation/ProductRecommendationService');
const ProductResponseDTO = require('../dto/response/ProductResponseDTO');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');

const recommendationService = new ProductRecommendationService();

// Initialize service on startup
recommendationService.initialize();

/**
 * Get recommended products for a category
 * Uses DFS traversal to include products from all descendant categories
 * @route GET /api/recommendations/products/:categoryId
 * @access Public
 */
const getRecommendedProducts = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;
  
  const options = {
    page: parseInt(req.query.page) || 1,
    limit: parseInt(req.query.limit) || 20,
    sortBy: req.query.sortBy || 'createdAt',
    sortOrder: req.query.sortOrder || 'desc'
  };

  const result = await recommendationService.getRecommendedProducts(categoryId, options);

  const productsResponse = result.products.map(product => 
    ProductResponseDTO.fromEntity(product).toObject()
  );

  ApiResponse.success(res, 200, {
    category: result.category,
    products: productsResponse,
    metadata: result.metadata,
    pagination: result.pagination
  }, 'Recommended products retrieved successfully');
});

/**
 * Get recommended products with category details
 * @route GET /api/recommendations/products/:categoryId/detailed
 * @access Public
 */
const getRecommendedProductsWithCategories = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;
  
  const options = {
    page: parseInt(req.query.page) || 1,
    limit: parseInt(req.query.limit) || 20,
    sortBy: req.query.sortBy || 'createdAt',
    sortOrder: req.query.sortOrder || 'desc'
  };

  const result = await recommendationService.getRecommendedProductsWithCategories(categoryId, options);

  ApiResponse.success(res, 200, {
    category: result.category,
    products: result.products,
    metadata: result.metadata,
    pagination: result.pagination
  }, 'Detailed recommended products retrieved successfully');
});

/**
 * Get related products (from sibling categories)
 * @route GET /api/recommendations/related/:categoryId
 * @access Public
 */
const getRelatedProducts = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;
  const limit = parseInt(req.query.limit) || 10;

  const products = await recommendationService.getRelatedProducts(categoryId, { limit });

  const productsResponse = products.map(product => 
    ProductResponseDTO.fromEntity(product).toObject()
  );

  ApiResponse.success(res, 200, {
    products: productsResponse
  }, 'Related products retrieved successfully');
});

/**
 * Get popular products from a category tree
 * @route GET /api/recommendations/popular/:categoryId
 * @access Public
 */
const getPopularProducts = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;
  const limit = parseInt(req.query.limit) || 10;

  const products = await recommendationService.getPopularProducts(categoryId, limit);

  const productsResponse = products.map(product => 
    ProductResponseDTO.fromEntity(product).toObject()
  );

  ApiResponse.success(res, 200, {
    products: productsResponse
  }, 'Popular products retrieved successfully');
});

/**
 * Get new arrivals from a category tree
 * @route GET /api/recommendations/new/:categoryId
 * @access Public
 */
const getNewArrivals = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;
  const limit = parseInt(req.query.limit) || 10;

  const products = await recommendationService.getNewArrivals(categoryId, limit);

  const productsResponse = products.map(product => 
    ProductResponseDTO.fromEntity(product).toObject()
  );

  ApiResponse.success(res, 200, {
    products: productsResponse
  }, 'New arrivals retrieved successfully');
});

/**
 * Get product count for a category tree
 * @route GET /api/recommendations/count/:categoryId
 * @access Public
 */
const getCategoryProductCount = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;

  const count = await recommendationService.getCategoryProductCount(categoryId);

  ApiResponse.success(res, 200, count, 'Category product count retrieved successfully');
});

/**
 * Warm up recommendation cache
 * @route POST /api/recommendations/cache/warmup
 * @access Admin
 */
const warmUpCache = asyncHandler(async (req, res) => {
  const { categoryIds = [] } = req.body;

  await recommendationService.warmUpCache(categoryIds);

  ApiResponse.success(res, 200, {
    message: 'Cache warm-up initiated',
    categoryCount: categoryIds.length
  }, 'Cache warm-up completed successfully');
});

/**
 * Invalidate recommendation cache
 * @route POST /api/recommendations/cache/invalidate
 * @access Admin
 */
const invalidateCache = asyncHandler(async (req, res) => {
  await recommendationService.invalidateCache();

  ApiResponse.success(res, 200, {
    message: 'Recommendation cache invalidated'
  }, 'Cache invalidated successfully');
});

module.exports = {
  getRecommendedProducts,
  getRecommendedProductsWithCategories,
  getRelatedProducts,
  getPopularProducts,
  getNewArrivals,
  getCategoryProductCount,
  warmUpCache,
  invalidateCache
};






