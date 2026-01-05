const ProductService = require('../services/productService');
const ProductResponseDTO = require('../dto/response/ProductResponseDTO');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');

const productService = new ProductService();

/**
 * Create a new product
 * @route POST /api/products
 * @access Admin
 */
const createProduct = asyncHandler(async (req, res) => {
  const productData = req.body;

  const product = await productService.createProduct(productData);
  const productResponse = ProductResponseDTO.fromEntity(product);

  ApiResponse.created(res, productResponse.toObject(), 'Product created successfully');
});

/**
 * Update a product
 * @route PUT /api/products/:id
 * @access Admin
 */
const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  const product = await productService.updateProduct(id, updateData);
  const productResponse = ProductResponseDTO.fromEntity(product);

  ApiResponse.success(res, 200, productResponse.toObject(), 'Product updated successfully');
});

/**
 * Delete a product (soft delete)
 * @route DELETE /api/products/:id
 * @access Admin
 */
const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const product = await productService.deleteProduct(id);
  const productResponse = ProductResponseDTO.fromEntity(product);

  ApiResponse.success(res, 200, productResponse.toObject(), 'Product deleted successfully');
});

/**
 * Get all products (with admin filters)
 * @route GET /api/products/admin
 * @access Admin
 */
const getAllProducts = asyncHandler(async (req, res) => {
  const options = {
    page: parseInt(req.query.page) || 1,
    limit: parseInt(req.query.limit) || 20,
    status: req.query.status,
    categoryId: req.query.categoryId,
    search: req.query.search
  };

  const result = await productService.getAllProducts(options);

  const productsResponse = result.products.map(product => 
    ProductResponseDTO.fromEntity(product).toObject()
  );

  ApiResponse.success(res, 200, {
    products: productsResponse,
    pagination: result.pagination
  }, 'Products retrieved successfully');
});

/**
 * Get active products (public view)
 * @route GET /api/products
 * @access Public
 */
const getProducts = asyncHandler(async (req, res) => {
  const options = {
    page: parseInt(req.query.page) || 1,
    limit: parseInt(req.query.limit) || 20,
    categoryId: req.query.categoryId,
    search: req.query.search
  };

  const result = await productService.getActiveProducts(options);

  const productsResponse = result.products.map(product => 
    ProductResponseDTO.fromEntity(product).toObject()
  );

  ApiResponse.success(res, 200, {
    products: productsResponse,
    pagination: result.pagination
  }, 'Products retrieved successfully');
});

/**
 * Get product by ID
 * @route GET /api/products/:id
 * @access Public
 */
const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  // Check if user is admin
  const isAdmin = req.user && req.user.role === 'ADMIN';
  
  // For public users, only show active products
  const product = await productService.getProductById(id, !isAdmin);
  
  const productResponse = ProductResponseDTO.fromEntity(product);

  ApiResponse.success(res, 200, productResponse.toObject(), 'Product retrieved successfully');
});

/**
 * Get product by SKU
 * @route GET /api/products/sku/:sku
 * @access Public
 */
const getProductBySku = asyncHandler(async (req, res) => {
  const { sku } = req.params;
  
  const product = await productService.getProductBySku(sku);
  
  // Check if user is admin
  const isAdmin = req.user && req.user.role === 'ADMIN';
  
  // For public users, only show active products
  if (!isAdmin && !product.isActive()) {
    const ApiError = require('../utils/apiError');
    throw ApiError.notFound('Product not found');
  }
  
  const productResponse = ProductResponseDTO.fromEntity(product);

  ApiResponse.success(res, 200, productResponse.toObject(), 'Product retrieved successfully');
});

/**
 * Search products
 * @route GET /api/products/search
 * @access Public
 */
const searchProducts = asyncHandler(async (req, res) => {
  const { q } = req.query;
  
  if (!q || q.trim().length < 2) {
    const ApiError = require('../utils/apiError');
    throw ApiError.badRequest('Search query must be at least 2 characters');
  }

  const options = {
    page: parseInt(req.query.page) || 1,
    limit: parseInt(req.query.limit) || 20,
    onlyActive: !(req.user && req.user.role === 'ADMIN')
  };

  const result = await productService.searchProducts(q, options);

  const productsResponse = result.products.map(product => 
    ProductResponseDTO.fromEntity(product).toObject()
  );

  ApiResponse.success(res, 200, {
    products: productsResponse,
    query: result.query,
    pagination: result.pagination
  }, 'Search completed successfully');
});

/**
 * Update product stock
 * @route PATCH /api/products/:id/stock
 * @access Admin
 */
const updateStock = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;

  if (quantity === undefined || isNaN(quantity)) {
    const ApiError = require('../utils/apiError');
    throw ApiError.badRequest('Quantity is required and must be a number');
  }

  const product = await productService.updateStock(id, parseInt(quantity));
  const productResponse = ProductResponseDTO.fromEntity(product);

  ApiResponse.success(res, 200, productResponse.toObject(), 'Stock updated successfully');
});

/**
 * Activate a product
 * @route PATCH /api/products/:id/activate
 * @access Admin
 */
const activateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const product = await productService.activateProduct(id);
  const productResponse = ProductResponseDTO.fromEntity(product);

  ApiResponse.success(res, 200, productResponse.toObject(), 'Product activated successfully');
});

/**
 * Get low stock products
 * @route GET /api/products/admin/low-stock
 * @access Admin
 */
const getLowStockProducts = asyncHandler(async (req, res) => {
  const threshold = parseInt(req.query.threshold) || 10;

  const products = await productService.getLowStockProducts(threshold);
  
  const productsResponse = products.map(product => 
    ProductResponseDTO.fromEntity(product).toObject()
  );

  ApiResponse.success(res, 200, {
    products: productsResponse,
    threshold
  }, 'Low stock products retrieved successfully');
});

module.exports = {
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
};






