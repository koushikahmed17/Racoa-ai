const CacheService = require('../cache/CacheService');
const logger = require('../../utils/logger');

/**
 * CategoryCacheService
 * Specialized caching service for category tree and DFS traversal results
 * Reduces database load for category-based product recommendations
 */
class CategoryCacheService extends CacheService {
  constructor() {
    super();
    this.CACHE_PREFIX = 'category:';
    this.TREE_KEY = `${this.CACHE_PREFIX}tree`;
    this.DFS_PREFIX = `${this.CACHE_PREFIX}dfs:`;
    this.DEFAULT_TTL = 3600; // 1 hour
  }

  /**
   * Get cached category tree
   * @returns {Promise<Array|null>} Category tree or null
   */
  async getCachedCategoryTree() {
    try {
      const tree = await this.get(this.TREE_KEY);
      
      if (tree) {
        logger.debug('CategoryCache: Tree retrieved from cache');
        return tree;
      }
      
      return null;
    } catch (error) {
      logger.error('CategoryCache: Error getting tree:', error);
      return null;
    }
  }

  /**
   * Set category tree in cache
   * @param {Array} tree - Category tree to cache
   * @param {number} ttl - Time to live in seconds
   * @returns {Promise<boolean>} True if successful
   */
  async setCategoryTree(tree, ttl = this.DEFAULT_TTL) {
    try {
      const success = await this.set(this.TREE_KEY, tree, ttl);
      
      if (success) {
        logger.info('CategoryCache: Tree cached successfully');
      }
      
      return success;
    } catch (error) {
      logger.error('CategoryCache: Error caching tree:', error);
      return false;
    }
  }

  /**
   * Get cached DFS traversal result for a category
   * Returns all descendant category IDs
   * @param {string} categoryId - Category ID
   * @returns {Promise<Array<string>|null>} Array of category IDs or null
   */
  async getCachedDFSResult(categoryId) {
    try {
      const key = `${this.DFS_PREFIX}${categoryId}`;
      const result = await this.get(key);
      
      if (result) {
        logger.debug(`CategoryCache: DFS result for ${categoryId} retrieved from cache`);
        return result;
      }
      
      return null;
    } catch (error) {
      logger.error(`CategoryCache: Error getting DFS result for ${categoryId}:`, error);
      return null;
    }
  }

  /**
   * Set DFS traversal result in cache
   * @param {string} categoryId - Category ID
   * @param {Array<string>} categoryIds - Array of descendant category IDs
   * @param {number} ttl - Time to live in seconds
   * @returns {Promise<boolean>} True if successful
   */
  async setDFSResult(categoryId, categoryIds, ttl = this.DEFAULT_TTL) {
    try {
      const key = `${this.DFS_PREFIX}${categoryId}`;
      const success = await this.set(key, categoryIds, ttl);
      
      if (success) {
        logger.debug(`CategoryCache: DFS result for ${categoryId} cached (${categoryIds.length} categories)`);
      }
      
      return success;
    } catch (error) {
      logger.error(`CategoryCache: Error caching DFS result for ${categoryId}:`, error);
      return false;
    }
  }

  /**
   * Invalidate all category cache
   * Used when category structure changes
   * @returns {Promise<boolean>} True if successful
   */
  async invalidateCategoryCache() {
    try {
      // Delete category tree
      await this.delete(this.TREE_KEY);
      
      // Delete all DFS results
      const deletedCount = await this.deletePattern(`${this.DFS_PREFIX}*`);
      
      logger.info(`CategoryCache: Invalidated (tree + ${deletedCount} DFS results)`);
      return true;
    } catch (error) {
      logger.error('CategoryCache: Error invalidating cache:', error);
      return false;
    }
  }

  /**
   * Invalidate DFS cache for specific category and its ancestors
   * Used when products are assigned to a category
   * @param {string} categoryId - Category ID
   * @param {Array<string>} ancestorIds - Ancestor category IDs
   * @returns {Promise<boolean>} True if successful
   */
  async invalidateDFSForCategory(categoryId, ancestorIds = []) {
    try {
      const idsToInvalidate = [categoryId, ...ancestorIds];
      const keys = idsToInvalidate.map(id => `${this.DFS_PREFIX}${id}`);
      
      for (const key of keys) {
        await this.delete(key);
      }
      
      logger.info(`CategoryCache: Invalidated DFS for ${idsToInvalidate.length} categories`);
      return true;
    } catch (error) {
      logger.error(`CategoryCache: Error invalidating DFS for category ${categoryId}:`, error);
      return false;
    }
  }

  /**
   * Warm up cache by pre-loading category tree
   * @param {Function} loadTreeFunction - Function to load tree from database
   * @returns {Promise<Array|null>} Loaded tree or null
   */
  async warmUpCache(loadTreeFunction) {
    try {
      logger.info('CategoryCache: Warming up cache...');
      
      // Check if tree is already cached
      let tree = await this.getCachedCategoryTree();
      
      if (tree) {
        logger.info('CategoryCache: Tree already in cache');
        return tree;
      }
      
      // Load tree from database
      if (typeof loadTreeFunction === 'function') {
        tree = await loadTreeFunction();
        
        if (tree) {
          await this.setCategoryTree(tree);
          logger.info('CategoryCache: Warm-up completed successfully');
          return tree;
        }
      }
      
      logger.warn('CategoryCache: Warm-up failed - no data loaded');
      return null;
    } catch (error) {
      logger.error('CategoryCache: Warm-up error:', error);
      return null;
    }
  }

  /**
   * Get cache statistics for categories
   * @returns {Promise<Object>} Cache statistics
   */
  async getCategoryStats() {
    try {
      const treeExists = await this.exists(this.TREE_KEY);
      const treeTTL = treeExists ? await this.getTTL(this.TREE_KEY) : -2;
      
      return {
        enabled: this.isEnabled(),
        treeCache: {
          exists: treeExists,
          ttl: treeTTL
        }
      };
    } catch (error) {
      logger.error('CategoryCache: Error getting stats:', error);
      return {
        enabled: false,
        error: error.message
      };
    }
  }

  /**
   * Batch cache multiple DFS results
   * Useful for pre-caching common categories
   * @param {Object} dfsResults - Object with categoryId as key and categoryIds array as value
   * @param {number} ttl - Time to live in seconds
   * @returns {Promise<boolean>} True if successful
   */
  async batchSetDFSResults(dfsResults, ttl = this.DEFAULT_TTL) {
    try {
      const entries = {};
      
      for (const [categoryId, categoryIds] of Object.entries(dfsResults)) {
        const key = `${this.DFS_PREFIX}${categoryId}`;
        entries[key] = categoryIds;
      }
      
      const success = await this.setMany(entries, ttl);
      
      if (success) {
        logger.info(`CategoryCache: Batch cached ${Object.keys(dfsResults).length} DFS results`);
      }
      
      return success;
    } catch (error) {
      logger.error('CategoryCache: Error batch caching DFS results:', error);
      return false;
    }
  }
}

module.exports = CategoryCacheService;






