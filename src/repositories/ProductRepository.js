const BaseRepository = require('./BaseRepository');
const { prisma } = require('../config/database');
const Product = require('../core/entities/Product');
const ProductStatus = require('../constants/productStatus');

/**
 * Product Repository
 * Handles all database operations for Product entity
 */
class ProductRepository extends BaseRepository {
  constructor() {
    super(prisma, prisma.product);
  }

  /**
   * Create a new product
   * @param {Object} productData - Product data
   * @returns {Promise<Product>} Created product entity
   */
  async createProduct(productData) {
    const product = await this.create({
      name: productData.name,
      description: productData.description,
      sku: productData.sku,
      price: productData.price,
      stock: productData.stock || 0,
      status: productData.status || ProductStatus.DRAFT,
      categoryId: productData.categoryId || null,
      images: productData.images || []
    });

    return new Product(product);
  }

  /**
   * Update a product
   * @param {string} id - Product ID
   * @param {Object} data - Update data
   * @returns {Promise<Product>} Updated product entity
   */
  async updateProduct(id, data) {
    const product = await this.update(id, data);
    return new Product(product);
  }

  /**
   * Delete product (soft delete via status)
   * @param {string} id - Product ID
   * @returns {Promise<Product>} Deleted product entity
   */
  async deleteProduct(id) {
    const product = await this.update(id, { status: ProductStatus.INACTIVE });
    return new Product(product);
  }

  /**
   * Find product by ID
   * @param {string} id - Product ID
   * @param {Object} options - Query options
   * @returns {Promise<Product|null>} Product entity or null
   */
  async findById(id, options = {}) {
    const product = await super.findById(id, {
      include: {
        category: true
      },
      ...options
    });

    if (!product) {
      return null;
    }

    return new Product(product);
  }

  /**
   * Find product by SKU
   * @param {string} sku - Product SKU
   * @returns {Promise<Product|null>} Product entity or null
   */
  async findBySku(sku) {
    const product = await this.findOne({ sku: sku.toUpperCase() }, {
      include: {
        category: true
      }
    });

    if (!product) {
      return null;
    }

    return new Product(product);
  }

  /**
   * Find all active products
   * @param {Object} options - Query options (skip, take, orderBy, where)
   * @returns {Promise<Array<Product>>} Array of product entities
   */
  async findActiveProducts(options = {}) {
    const { skip, take, orderBy, where = {} } = options;

    const products = await this.findAll({
      where: {
        status: ProductStatus.ACTIVE,
        ...where
      },
      include: {
        category: true
      },
      skip,
      take,
      orderBy: orderBy || { createdAt: 'desc' }
    });

    return products.map(product => new Product(product));
  }

  /**
   * Find products by category IDs
   * Used for category-based recommendations
   * @param {Array<string>} categoryIds - Array of category IDs
   * @param {Object} options - Query options
   * @returns {Promise<Array<Product>>} Array of product entities
   */
  async findByCategoryIds(categoryIds, options = {}) {
    const { skip, take, orderBy } = options;

    const products = await this.findAll({
      where: {
        status: ProductStatus.ACTIVE,
        categoryId: {
          in: categoryIds
        }
      },
      include: {
        category: true
      },
      skip,
      take,
      orderBy: orderBy || { createdAt: 'desc' }
    });

    return products.map(product => new Product(product));
  }

  /**
   * Check if SKU exists
   * @param {string} sku - SKU to check
   * @param {string} excludeId - Product ID to exclude from check
   * @returns {Promise<boolean>} True if SKU exists
   */
  async skuExists(sku, excludeId = null) {
    const where = { sku: sku.toUpperCase() };
    
    if (excludeId) {
      where.id = { not: excludeId };
    }

    return await this.exists(where);
  }

  /**
   * Get all products (admin only)
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Products with pagination info
   */
  async getAllProducts(options = {}) {
    const { 
      skip = 0, 
      take = 20, 
      orderBy = { createdAt: 'desc' },
      where = {}
    } = options;

    const [products, total] = await Promise.all([
      this.findAll({
        where,
        include: {
          category: true
        },
        skip,
        take,
        orderBy
      }),
      this.count(where)
    ]);

    return {
      products: products.map(product => new Product(product)),
      total,
      skip,
      take
    };
  }

  /**
   * Search products by name or description
   * @param {string} query - Search query
   * @param {Object} options - Query options
   * @returns {Promise<Array<Product>>} Array of product entities
   */
  async searchProducts(query, options = {}) {
    const { skip, take, onlyActive = true } = options;

    const where = {
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } }
      ]
    };

    if (onlyActive) {
      where.status = ProductStatus.ACTIVE;
    }

    const products = await this.findAll({
      where,
      include: {
        category: true
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' }
    });

    return products.map(product => new Product(product));
  }

  /**
   * Update product stock
   * @param {string} id - Product ID
   * @param {number} quantity - Quantity to add/subtract (negative to reduce)
   * @returns {Promise<Product>} Updated product entity
   */
  async updateStock(id, quantity) {
    const product = await this.model.update({
      where: { id },
      data: {
        stock: {
          increment: quantity
        }
      }
    });

    return new Product(product);
  }

  /**
   * Get products count by category
   * @param {string} categoryId - Category ID
   * @returns {Promise<number>} Product count
   */
  async countByCategory(categoryId) {
    return await this.count({
      categoryId,
      status: ProductStatus.ACTIVE
    });
  }

  /**
   * Get low stock products
   * @param {number} threshold - Stock threshold
   * @returns {Promise<Array<Product>>} Array of low stock products
   */
  async getLowStockProducts(threshold = 10) {
    const products = await this.findAll({
      where: {
        status: ProductStatus.ACTIVE,
        stock: {
          lte: threshold,
          gt: 0
        }
      },
      include: {
        category: true
      },
      orderBy: { stock: 'asc' }
    });

    return products.map(product => new Product(product));
  }

  /**
   * Get out of stock products
   * @returns {Promise<Array<Product>>} Array of out of stock products
   */
  async getOutOfStockProducts() {
    const products = await this.findAll({
      where: {
        status: ProductStatus.ACTIVE,
        stock: 0
      },
      include: {
        category: true
      }
    });

    return products.map(product => new Product(product));
  }
}

module.exports = ProductRepository;






