const ProductRepository = require('../repositories/ProductRepository');
const CategoryRepository = require('../repositories/CategoryRepository');
const CategoryTreeService = require('./recommendation/CategoryTreeService');
const ApiError = require('../utils/apiError');
const ProductStatus = require('../constants/productStatus');
const logger = require('../utils/logger');

/**
 * ProductService
 * Handles product business logic
 */
class ProductService {
  constructor() {
    this.productRepository = new ProductRepository();
    this.categoryRepository = new CategoryRepository();
    this.categoryTreeService = new CategoryTreeService();
  }

  /**
   * Create a new product (Admin only)
   * @param {Object} productData - Product data
   * @returns {Promise<Product>} Created product
   */
  async createProduct(productData) {
    try {
      // Validate SKU uniqueness
      const skuExists = await this.productRepository.skuExists(productData.sku);
      
      if (skuExists) {
        throw ApiError.conflict('SKU already exists');
      }

      // Validate category if provided
      if (productData.categoryId) {
        const category = await this.categoryRepository.findById(productData.categoryId);
        
        if (!category) {
          throw ApiError.badRequest('Invalid category ID');
        }
      }

      // Create product
      const product = await this.productRepository.createProduct({
        ...productData,
        sku: productData.sku.toUpperCase(),
        status: productData.status || ProductStatus.DRAFT
      });

      logger.info(`ProductService: Product created - ${product.id}`);

      // Invalidate category cache if product is assigned to a category
      if (product.categoryId) {
        await this.categoryTreeService.invalidateCache();
      }

      return product;
    } catch (error) {
      logger.error('ProductService: Error creating product:', error);
      throw error;
    }
  }

  /**
   * Update a product (Admin only)
   * @param {string} productId - Product ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Product>} Updated product
   */
  async updateProduct(productId, updateData) {
    try {
      // Check if product exists
      const existingProduct = await this.productRepository.findById(productId);
      
      if (!existingProduct) {
        throw ApiError.notFound('Product not found');
      }

      // Validate SKU uniqueness if SKU is being updated
      if (updateData.sku) {
        const skuExists = await this.productRepository.skuExists(
          updateData.sku,
          productId
        );
        
        if (skuExists) {
          throw ApiError.conflict('SKU already exists');
        }
        
        updateData.sku = updateData.sku.toUpperCase();
      }

      // Validate category if being updated
      if (updateData.categoryId !== undefined) {
        if (updateData.categoryId !== null) {
          const category = await this.categoryRepository.findById(updateData.categoryId);
          
          if (!category) {
            throw ApiError.badRequest('Invalid category ID');
          }
        }
      }

      // Validate status change
      if (updateData.status === ProductStatus.ACTIVE) {
        const stock = updateData.stock !== undefined ? updateData.stock : existingProduct.stock;
        
        if (stock <= 0) {
          throw ApiError.badRequest('Cannot activate product with zero stock');
        }
      }

      // Update product
      const product = await this.productRepository.updateProduct(productId, updateData);

      logger.info(`ProductService: Product updated - ${productId}`);

      // Invalidate cache if category changed
      if (updateData.categoryId !== undefined && 
          updateData.categoryId !== existingProduct.categoryId) {
        await this.categoryTreeService.invalidateCache();
      }

      return product;
    } catch (error) {
      logger.error(`ProductService: Error updating product ${productId}:`, error);
      throw error;
    }
  }

  /**
   * Delete a product (soft delete via status) (Admin only)
   * @param {string} productId - Product ID
   * @returns {Promise<Product>} Deleted product
   */
  async deleteProduct(productId) {
    try {
      const product = await this.productRepository.findById(productId);
      
      if (!product) {
        throw ApiError.notFound('Product not found');
      }

      const deletedProduct = await this.productRepository.deleteProduct(productId);

      logger.info(`ProductService: Product deleted - ${productId}`);

      // Invalidate cache
      if (deletedProduct.categoryId) {
        await this.categoryTreeService.invalidateCache();
      }

      return deletedProduct;
    } catch (error) {
      logger.error(`ProductService: Error deleting product ${productId}:`, error);
      throw error;
    }
  }

  /**
   * Get all products with pagination (Admin only)
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Products with pagination
   */
  async getAllProducts(options = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        categoryId,
        search
      } = options;

      const skip = (page - 1) * limit;
      const where = {};

      if (status) {
        where.status = status;
      }

      if (categoryId) {
        where.categoryId = categoryId;
      }

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { sku: { contains: search, mode: 'insensitive' } }
        ];
      }

      const result = await this.productRepository.getAllProducts({
        skip,
        take: limit,
        where
      });

      return {
        products: result.products,
        pagination: {
          total: result.total,
          page,
          limit,
          totalPages: Math.ceil(result.total / limit)
        }
      };
    } catch (error) {
      logger.error('ProductService: Error getting all products:', error);
      throw error;
    }
  }

  /**
   * Get active products for public view
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Active products with pagination
   */
  async getActiveProducts(options = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        categoryId,
        search
      } = options;

      const skip = (page - 1) * limit;
      const where = {};

      if (categoryId) {
        where.categoryId = categoryId;
      }

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } }
        ];
      }

      const products = await this.productRepository.findActiveProducts({
        skip,
        take: limit,
        where
      });

      const total = await this.productRepository.count({
        status: ProductStatus.ACTIVE,
        ...where
      });

      return {
        products,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error('ProductService: Error getting active products:', error);
      throw error;
    }
  }

  /**
   * Get product by ID
   * @param {string} productId - Product ID
   * @param {boolean} onlyActive - Only return if active (default: false)
   * @returns {Promise<Product>} Product
   */
  async getProductById(productId, onlyActive = false) {
    try {
      const product = await this.productRepository.findById(productId);
      
      if (!product) {
        throw ApiError.notFound('Product not found');
      }

      if (onlyActive && !product.isActive()) {
        throw ApiError.notFound('Product not found');
      }

      return product;
    } catch (error) {
      logger.error(`ProductService: Error getting product ${productId}:`, error);
      throw error;
    }
  }

  /**
   * Get product by SKU
   * @param {string} sku - Product SKU
   * @returns {Promise<Product>} Product
   */
  async getProductBySku(sku) {
    try {
      const product = await this.productRepository.findBySku(sku);
      
      if (!product) {
        throw ApiError.notFound('Product not found');
      }

      return product;
    } catch (error) {
      logger.error(`ProductService: Error getting product by SKU ${sku}:`, error);
      throw error;
    }
  }

  /**
   * Update product stock
   * @param {string} productId - Product ID
   * @param {number} quantity - Quantity to add/subtract
   * @returns {Promise<Product>} Updated product
   */
  async updateStock(productId, quantity) {
    try {
      const product = await this.productRepository.findById(productId);
      
      if (!product) {
        throw ApiError.notFound('Product not found');
      }

      // Validate stock will not go negative
      if (product.stock + quantity < 0) {
        throw ApiError.badRequest('Insufficient stock');
      }

      const updatedProduct = await this.productRepository.updateStock(productId, quantity);

      logger.info(`ProductService: Stock updated for ${productId} - ${quantity > 0 ? '+' : ''}${quantity}`);

      return updatedProduct;
    } catch (error) {
      logger.error(`ProductService: Error updating stock for ${productId}:`, error);
      throw error;
    }
  }

  /**
   * Activate a product
   * @param {string} productId - Product ID
   * @returns {Promise<Product>} Activated product
   */
  async activateProduct(productId) {
    try {
      const product = await this.productRepository.findById(productId);
      
      if (!product) {
        throw ApiError.notFound('Product not found');
      }

      // Validate product can be activated
      const validation = product.validateForActivation();
      
      if (!validation.isValid) {
        throw ApiError.badRequest(`Cannot activate product: ${validation.errors.join(', ')}`);
      }

      return await this.productRepository.updateProduct(productId, {
        status: ProductStatus.ACTIVE
      });
    } catch (error) {
      logger.error(`ProductService: Error activating product ${productId}:`, error);
      throw error;
    }
  }

  /**
   * Get low stock products (Admin)
   * @param {number} threshold - Stock threshold
   * @returns {Promise<Array<Product>>} Low stock products
   */
  async getLowStockProducts(threshold = 10) {
    try {
      return await this.productRepository.getLowStockProducts(threshold);
    } catch (error) {
      logger.error('ProductService: Error getting low stock products:', error);
      throw error;
    }
  }

  /**
   * Search products
   * @param {string} query - Search query
   * @param {Object} options - Search options
   * @returns {Promise<Array<Product>>} Search results
   */
  async searchProducts(query, options = {}) {
    try {
      const { page = 1, limit = 20, onlyActive = true } = options;
      const skip = (page - 1) * limit;

      const products = await this.productRepository.searchProducts(query, {
        skip,
        take: limit,
        onlyActive
      });

      return {
        products,
        query,
        pagination: {
          page,
          limit
        }
      };
    } catch (error) {
      logger.error('ProductService: Error searching products:', error);
      throw error;
    }
  }
}

module.exports = ProductService;






