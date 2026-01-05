const express = require('express');
const router = express.Router();
const {
  createProduct,
  updateProduct,
  deleteProduct,
  getAllProducts,
  getProducts,
  getProductById,
  getProductBySku,
  searchProducts,
  updateStock,
  activateProduct,
  getLowStockProducts
} = require('../controllers/productController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const validate = require('../middleware/validation');
const {
  createProductSchema,
  updateProductSchema
} = require('../validators');

// Public routes
/**
 * @route   GET /api/products
 * @desc    Get all active products
 * @access  Public
 */
router.get('/', getProducts);

/**
 * @route   GET /api/products/search
 * @desc    Search products
 * @access  Public
 */
router.get('/search', searchProducts);

/**
 * @route   GET /api/products/sku/:sku
 * @desc    Get product by SKU
 * @access  Public
 */
router.get('/sku/:sku', getProductBySku);

/**
 * @route   GET /api/products/:id
 * @desc    Get product by ID
 * @access  Public
 */
router.get('/:id', getProductById);

// Admin routes
/**
 * @route   POST /api/products
 * @desc    Create a new product
 * @access  Admin
 */
router.post(
  '/',
  auth,
  adminAuth,
  validate(createProductSchema),
  createProduct
);

/**
 * @route   PUT /api/products/:id
 * @desc    Update a product
 * @access  Admin
 */
router.put(
  '/:id',
  auth,
  adminAuth,
  validate(updateProductSchema),
  updateProduct
);

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete a product (soft delete)
 * @access  Admin
 */
router.delete(
  '/:id',
  auth,
  adminAuth,
  deleteProduct
);

/**
 * @route   GET /api/products/admin/all
 * @desc    Get all products (admin view with filters)
 * @access  Admin
 */
router.get(
  '/admin/all',
  auth,
  adminAuth,
  getAllProducts
);

/**
 * @route   GET /api/products/admin/low-stock
 * @desc    Get low stock products
 * @access  Admin
 */
router.get(
  '/admin/low-stock',
  auth,
  adminAuth,
  getLowStockProducts
);

/**
 * @route   PATCH /api/products/:id/stock
 * @desc    Update product stock
 * @access  Admin
 */
router.patch(
  '/:id/stock',
  auth,
  adminAuth,
  updateStock
);

/**
 * @route   PATCH /api/products/:id/activate
 * @desc    Activate a product
 * @access  Admin
 */
router.patch(
  '/:id/activate',
  auth,
  adminAuth,
  activateProduct
);

module.exports = router;






