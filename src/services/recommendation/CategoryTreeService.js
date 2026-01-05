const CategoryRepository = require('../../repositories/CategoryRepository');
const CategoryCacheService = require('./CategoryCacheService');
const TreeNode = require('../../algorithms/dfs/TreeNode');
const CategoryTreeTraversal = require('../../algorithms/dfs/CategoryTreeTraversal');
const logger = require('../../utils/logger');

/**
 * CategoryTreeService
 * Manages category tree with caching and DFS traversal
 * Provides efficient category hierarchy operations for recommendations
 */
class CategoryTreeService {
  constructor() {
    this.categoryRepository = new CategoryRepository();
    this.cacheService = new CategoryCacheService();
    this.initialized = false;
  }

  /**
   * Initialize the service and cache
   * @returns {Promise<void>}
   */
  async initialize() {
    if (this.initialized) {
      return;
    }

    try {
      await this.cacheService.initialize();
      this.initialized = true;
      logger.info('CategoryTreeService: Initialized successfully');
    } catch (error) {
      logger.error('CategoryTreeService: Initialization error:', error);
      this.initialized = false;
    }
  }

  /**
   * Get category tree (from cache or database)
   * @param {boolean} forceRefresh - Force reload from database
   * @returns {Promise<Array<TreeNode>>} Array of root TreeNodes
   */
  async getCategoryTree(forceRefresh = false) {
    try {
      // Ensure service is initialized
      if (!this.initialized) {
        await this.initialize();
      }

      // Try to get from cache first (if not forcing refresh)
      if (!forceRefresh) {
        const cachedTree = await this.cacheService.getCachedCategoryTree();
        
        if (cachedTree) {
          // Reconstruct TreeNode objects from cached plain objects
          return this._reconstructTreeNodes(cachedTree);
        }
      }

      // Load from database
      logger.info('CategoryTreeService: Loading tree from database');
      const categories = await this.categoryRepository.getCategoryTree();

      // Convert to TreeNodes
      const treeNodes = categories.map(category => TreeNode.fromCategory(category));

      // Cache the tree (as plain objects)
      const plainTree = treeNodes.map(node => node.toObject(true));
      await this.cacheService.setCategoryTree(plainTree);

      return treeNodes;
    } catch (error) {
      logger.error('CategoryTreeService: Error getting category tree:', error);
      throw error;
    }
  }

  /**
   * Get all descendant category IDs using DFS traversal
   * Uses cache for performance
   * @param {string} categoryId - Starting category ID
   * @param {boolean} includeSelf - Include the starting category (default: true)
   * @returns {Promise<Array<string>>} Array of category IDs
   */
  async getDescendantCategoryIds(categoryId, includeSelf = true) {
    try {
      // Ensure service is initialized
      if (!this.initialized) {
        await this.initialize();
      }

      // Try to get from cache first
      const cachedResult = await this.cacheService.getCachedDFSResult(categoryId);
      
      if (cachedResult) {
        return includeSelf ? cachedResult : cachedResult.filter(id => id !== categoryId);
      }

      // Get category tree
      const tree = await this.getCategoryTree();

      // Find the target node in the tree
      const targetNode = CategoryTreeTraversal.findNodeInForest(tree, categoryId);

      if (!targetNode) {
        logger.warn(`CategoryTreeService: Category ${categoryId} not found in tree`);
        return includeSelf ? [categoryId] : [];
      }

      // Perform DFS traversal to get all descendant IDs
      const categoryIds = CategoryTreeTraversal.getAllDescendantIds(targetNode, true);

      // Cache the result
      await this.cacheService.setDFSResult(categoryId, categoryIds);

      // Return result based on includeSelf parameter
      return includeSelf ? categoryIds : categoryIds.filter(id => id !== categoryId);
    } catch (error) {
      logger.error(`CategoryTreeService: Error getting descendants for ${categoryId}:`, error);
      // Return at least the category itself on error
      return includeSelf ? [categoryId] : [];
    }
  }

  /**
   * Invalidate category cache
   * Called when category structure changes
   * @returns {Promise<void>}
   */
  async invalidateCache() {
    try {
      await this.cacheService.invalidateCategoryCache();
      logger.info('CategoryTreeService: Cache invalidated');
    } catch (error) {
      logger.error('CategoryTreeService: Error invalidating cache:', error);
    }
  }

  /**
   * Warm up cache by pre-loading category tree
   * @returns {Promise<void>}
   */
  async warmUpCache() {
    try {
      logger.info('CategoryTreeService: Warming up cache...');
      
      await this.cacheService.warmUpCache(async () => {
        const categories = await this.categoryRepository.getCategoryTree();
        const treeNodes = categories.map(category => TreeNode.fromCategory(category));
        return treeNodes.map(node => node.toObject(true));
      });
      
      logger.info('CategoryTreeService: Cache warm-up completed');
    } catch (error) {
      logger.error('CategoryTreeService: Cache warm-up error:', error);
    }
  }

  /**
   * Get category with all ancestors
   * @param {string} categoryId - Category ID
   * @returns {Promise<Object>} Category with path information
   */
  async getCategoryWithPath(categoryId) {
    try {
      const tree = await this.getCategoryTree();
      const path = CategoryTreeTraversal.getPath(tree, categoryId);
      
      const category = await this.categoryRepository.findById(categoryId);
      
      if (!category) {
        return null;
      }

      return {
        ...category.toObject(),
        path,
        depth: path.length - 1
      };
    } catch (error) {
      logger.error(`CategoryTreeService: Error getting category path for ${categoryId}:`, error);
      return null;
    }
  }

  /**
   * Get tree statistics
   * @returns {Promise<Object>} Tree statistics
   */
  async getTreeStatistics() {
    try {
      const tree = await this.getCategoryTree();
      
      const stats = {
        totalTrees: tree.length,
        categories: []
      };

      for (const rootNode of tree) {
        const nodeStats = CategoryTreeTraversal.getStatistics(rootNode);
        stats.categories.push({
          rootId: rootNode.id,
          rootName: rootNode.getData('name'),
          ...nodeStats
        });
      }

      return stats;
    } catch (error) {
      logger.error('CategoryTreeService: Error getting tree statistics:', error);
      return null;
    }
  }

  /**
   * Reconstruct TreeNode objects from plain cached objects
   * @private
   * @param {Array<Object>} plainTree - Plain object tree from cache
   * @returns {Array<TreeNode>} Array of TreeNodes
   */
  _reconstructTreeNodes(plainTree) {
    const reconstruct = (plainNode) => {
      const node = new TreeNode(plainNode.id, plainNode.data);
      
      if (plainNode.children && plainNode.children.length > 0) {
        plainNode.children.forEach(plainChild => {
          node.addChild(reconstruct(plainChild));
        });
      }
      
      return node;
    };

    return plainTree.map(plainNode => reconstruct(plainNode));
  }
}

module.exports = CategoryTreeService;






