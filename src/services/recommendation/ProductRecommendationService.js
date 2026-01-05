const ProductRepository = require('../../repositories/ProductRepository');
const CategoryRepository = require('../../repositories/CategoryRepository');
const CategoryTreeService = require('./CategoryTreeService');
const ApiError = require('../../utils/apiError');
const logger = require('../../utils/logger');

/**
 * ProductRecommendationService
 * Provides category-based product recommendations using DFS traversal
 * Implements efficient caching for optimal performance
 */
class ProductRecommendationService {
  constructor() {
    this.productRepository = new ProductRepository();
    this.categoryRepository = new CategoryRepository();
    this.categoryTreeService = new CategoryTreeService();
  }

  /**
   * Initialize the service
   * @returns {Promise<void>}
   */
  async initialize() {
    await this.categoryTreeService.initialize();
  }

  /**
   * Get recommended products for a category
   * Includes products from the category and all its descendant categories
   * Uses DFS traversal with Redis caching for performance
   * 
   * @param {string} categoryId - Category ID
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Recommended products with metadata
   */
  async getRecommendedProducts(categoryId, options = {}) {
    try {
      // Validate category exists
      const category = await this.categoryRepository.findById(categoryId);
      
      if (!category) {
        throw ApiError.notFound('Category not found');
      }

      // Get all descendant category IDs using cached DFS traversal
      // This includes the category itself
      const categoryIds = await this.categoryTreeService.getDescendantCategoryIds(
        categoryId,
        true // Include self
      );

      logger.info(`ProductRecommendation: Found ${categoryIds.length} categories for ${categoryId}`);

      // Get products from all related categories
      const {
        page = 1,
        limit = 20,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = options;

      const skip = (page - 1) * limit;
      const orderBy = { [sortBy]: sortOrder };

      // Fetch products using optimized IN query
      const products = await this.productRepository.findByCategoryIds(categoryIds, {
        skip,
        take: limit,
        orderBy
      });

      // Get total count for pagination
      const total = await this.productRepository.count({
        categoryId: {
          in: categoryIds
        },
        status: 'ACTIVE'
      });

      logger.info(`ProductRecommendation: Returning ${products.length} products for category ${categoryId}`);

      return {
        category: category.toObject(),
        products,
        metadata: {
          categoriesIncluded: categoryIds.length,
          categoryIds: categoryIds
        },
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error(`ProductRecommendation: Error getting recommendations for ${categoryId}:`, error);
      throw error;
    }
  }

  /**
   * Get recommended products with category details
   * Includes information about which category each product belongs to
   * 
   * @param {string} categoryId - Category ID
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Products with category details
   */
  async getRecommendedProductsWithCategories(categoryId, options = {}) {
    try {
      const result = await this.getRecommendedProducts(categoryId, options);

      // Enrich products with category information
      const enrichedProducts = result.products.map(product => {
        const productObj = product.toObject();
        
        return {
          ...productObj,
          categoryName: product.category?.name || null,
          categorySlug: product.category?.slug || null
        };
      });

      return {
        ...result,
        products: enrichedProducts
      };
    } catch (error) {
      logger.error(`ProductRecommendation: Error getting enriched recommendations:`, error);
      throw error;
    }
  }

  /**
   * Get related products across sibling categories
   * Useful for "you might also like" features
   * 
   * @param {string} categoryId - Category ID
   * @param {Object} options - Query options
   * @returns {Promise<Array<Product>>} Related products
   */
  async getRelatedProducts(categoryId, options = {}) {
    try {
      // Get the category
      const category = await this.categoryRepository.findById(categoryId);
      
      if (!category) {
        throw ApiError.notFound('Category not found');
      }

      // If category has no parent, return products from the same category
      if (!category.parentId) {
        const products = await this.productRepository.findByCategoryIds([categoryId], {
          take: options.limit || 10
        });
        
        return products;
      }

      // Get sibling categories (same parent)
      const siblings = await this.categoryRepository.getChildren(category.parentId);
      const siblingIds = siblings
        .map(sibling => sibling.id)
        .filter(id => id !== categoryId);

      if (siblingIds.length === 0) {
        // No siblings, return products from parent category
        const products = await this.productRepository.findByCategoryIds([category.parentId], {
          take: options.limit || 10
        });
        
        return products;
      }

      // Get products from sibling categories
      const products = await this.productRepository.findByCategoryIds(siblingIds, {
        take: options.limit || 10,
        orderBy: { createdAt: 'desc' }
      });

      return products;
    } catch (error) {
      logger.error(`ProductRecommendation: Error getting related products:`, error);
      throw error;
    }
  }

  /**
   * Get popular products from a category tree
   * Based on stock movements (products with lower stock = more popular)
   * 
   * @param {string} categoryId - Category ID
   * @param {number} limit - Number of products to return
   * @returns {Promise<Array<Product>>} Popular products
   */
  async getPopularProducts(categoryId, limit = 10) {
    try {
      // Get all category IDs in tree
      const categoryIds = await this.categoryTreeService.getDescendantCategoryIds(
        categoryId,
        true
      );

      // Get products ordered by stock (lower stock = more popular)
      // This is a simple heuristic - can be enhanced with actual sales data
      const products = await this.productRepository.findByCategoryIds(categoryIds, {
        take: limit,
        orderBy: { stock: 'asc' } // Lower stock first
      });

      // Filter out zero-stock items
      const availableProducts = products.filter(product => product.isInStock());

      return availableProducts;
    } catch (error) {
      logger.error(`ProductRecommendation: Error getting popular products:`, error);
      throw error;
    }
  }

  /**
   * Get new arrivals from a category tree
   * 
   * @param {string} categoryId - Category ID
   * @param {number} limit - Number of products to return
   * @returns {Promise<Array<Product>>} New products
   */
  async getNewArrivals(categoryId, limit = 10) {
    try {
      // Get all category IDs in tree
      const categoryIds = await this.categoryTreeService.getDescendantCategoryIds(
        categoryId,
        true
      );

      // Get newest products
      const products = await this.productRepository.findByCategoryIds(categoryIds, {
        take: limit,
        orderBy: { createdAt: 'desc' }
      });

      return products;
    } catch (error) {
      logger.error(`ProductRecommendation: Error getting new arrivals:`, error);
      throw error;
    }
  }

  /**
   * Get product count by category tree
   * Useful for category browsing UIs
   * 
   * @param {string} categoryId - Category ID
   * @returns {Promise<Object>} Product count information
   */
  async getCategoryProductCount(categoryId) {
    try {
      // Get all category IDs in tree
      const categoryIds = await this.categoryTreeService.getDescendantCategoryIds(
        categoryId,
        true
      );

      // Get counts
      const totalCount = await this.productRepository.count({
        categoryId: {
          in: categoryIds
        },
        status: 'ACTIVE'
      });

      const directCount = await this.productRepository.countByCategory(categoryId);

      return {
        categoryId,
        directProducts: directCount,
        totalProducts: totalCount,
        descendantProducts: totalCount - directCount,
        categoriesIncluded: categoryIds.length
      };
    } catch (error) {
      logger.error(`ProductRecommendation: Error getting category product count:`, error);
      throw error;
    }
  }

  /**
   * Warm up recommendation cache for common categories
   * Should be called on application startup or scheduled
   * 
   * @param {Array<string>} categoryIds - Category IDs to warm up
   * @returns {Promise<void>}
   */
  async warmUpCache(categoryIds = []) {
    try {
      logger.info('ProductRecommendation: Warming up cache...');

      // Warm up category tree cache
      await this.categoryTreeService.warmUpCache();

      // Pre-cache DFS results for specified categories
      if (categoryIds.length > 0) {
        for (const categoryId of categoryIds) {
          await this.categoryTreeService.getDescendantCategoryIds(categoryId, true);
        }
        
        logger.info(`ProductRecommendation: Warmed up ${categoryIds.length} category DFS results`);
      }

      logger.info('ProductRecommendation: Cache warm-up completed');
    } catch (error) {
      logger.error('ProductRecommendation: Cache warm-up error:', error);
    }
  }

  /**
   * Invalidate recommendation cache
   * Called when products or categories change
   * 
   * @returns {Promise<void>}
   */
  async invalidateCache() {
    try {
      await this.categoryTreeService.invalidateCache();
      logger.info('ProductRecommendation: Cache invalidated');
    } catch (error) {
      logger.error('ProductRecommendation: Error invalidating cache:', error);
    }
  }
}

module.exports = ProductRecommendationService;






