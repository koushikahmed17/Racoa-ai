const TreeNode = require('./TreeNode');

/**
 * CategoryTreeTraversal
 * Implements Depth-First Search (DFS) traversal for category tree
 * Used to find all descendant categories for product recommendations
 */
class CategoryTreeTraversal {
  /**
   * Perform DFS traversal to get all descendant category IDs
   * Includes the starting category itself
   * 
   * @param {TreeNode} startNode - Starting node for traversal
   * @param {boolean} includeSelf - Include starting node ID in results (default: true)
   * @returns {Array<string>} Array of category IDs (self + all descendants)
   */
  static getAllDescendantIds(startNode, includeSelf = true) {
    const categoryIds = [];

    if (includeSelf) {
      categoryIds.push(startNode.id);
    }

    // Recursive DFS traversal
    this._dfsTraversal(startNode, categoryIds);

    return categoryIds;
  }

  /**
   * Internal DFS traversal helper (recursive)
   * @private
   * @param {TreeNode} node - Current node
   * @param {Array<string>} result - Accumulator array for results
   */
  static _dfsTraversal(node, result) {
    // Visit all children
    for (const child of node.getChildren()) {
      // Add child ID to result
      result.push(child.id);
      
      // Recursively traverse child's descendants
      this._dfsTraversal(child, result);
    }
  }

  /**
   * Perform DFS traversal and execute callback on each node
   * @param {TreeNode} startNode - Starting node
   * @param {Function} callback - Callback function(node, depth)
   * @param {boolean} includeSelf - Include starting node (default: true)
   */
  static traverse(startNode, callback, includeSelf = true) {
    const depth = 0;

    if (includeSelf && typeof callback === 'function') {
      callback(startNode, depth);
    }

    this._dfsTraverseWithCallback(startNode, callback, depth);
  }

  /**
   * Internal DFS traversal with callback
   * @private
   * @param {TreeNode} node - Current node
   * @param {Function} callback - Callback function
   * @param {number} depth - Current depth
   */
  static _dfsTraverseWithCallback(node, callback, depth) {
    for (const child of node.getChildren()) {
      if (typeof callback === 'function') {
        callback(child, depth + 1);
      }
      
      this._dfsTraverseWithCallback(child, callback, depth + 1);
    }
  }

  /**
   * Find node by ID using DFS
   * @param {TreeNode} rootNode - Root node to start search
   * @param {string} targetId - ID to find
   * @returns {TreeNode|null} Found node or null
   */
  static findNodeById(rootNode, targetId) {
    if (rootNode.id === targetId) {
      return rootNode;
    }

    // Search in children
    for (const child of rootNode.getChildren()) {
      const found = this.findNodeById(child, targetId);
      if (found) {
        return found;
      }
    }

    return null;
  }

  /**
   * Find node by ID in forest (multiple root nodes)
   * @param {Array<TreeNode>} rootNodes - Array of root nodes
   * @param {string} targetId - ID to find
   * @returns {TreeNode|null} Found node or null
   */
  static findNodeInForest(rootNodes, targetId) {
    for (const root of rootNodes) {
      const found = this.findNodeById(root, targetId);
      if (found) {
        return found;
      }
    }
    return null;
  }

  /**
   * Get all category IDs from tree/subtree
   * @param {TreeNode} node - Starting node
   * @returns {Array<string>} All category IDs in subtree
   */
  static getAllIds(node) {
    return this.getAllDescendantIds(node, true);
  }

  /**
   * Get category path from root to target
   * @param {Array<TreeNode>} rootNodes - Root nodes
   * @param {string} targetId - Target category ID
   * @returns {Array<string>} Path of category IDs from root to target
   */
  static getPath(rootNodes, targetId) {
    const path = [];
    
    const findPath = (node, target, currentPath) => {
      currentPath.push(node.id);
      
      if (node.id === target) {
        return true;
      }
      
      for (const child of node.getChildren()) {
        if (findPath(child, target, currentPath)) {
          return true;
        }
      }
      
      currentPath.pop();
      return false;
    };

    for (const root of rootNodes) {
      if (findPath(root, targetId, path)) {
        return path;
      }
      path.length = 0; // Reset for next root
    }

    return path;
  }

  /**
   * Get level order traversal (breadth-first)
   * Useful for displaying tree by levels
   * @param {TreeNode} rootNode - Root node
   * @returns {Array<Array<TreeNode>>} Array of levels, each containing nodes
   */
  static getLevelOrder(rootNode) {
    const levels = [];
    const queue = [{ node: rootNode, level: 0 }];

    while (queue.length > 0) {
      const { node, level } = queue.shift();

      if (!levels[level]) {
        levels[level] = [];
      }

      levels[level].push(node);

      for (const child of node.getChildren()) {
        queue.push({ node: child, level: level + 1 });
      }
    }

    return levels;
  }

  /**
   * Count total nodes in tree
   * @param {TreeNode} node - Root node
   * @returns {number} Total number of nodes
   */
  static countNodes(node) {
    let count = 1; // Count self

    for (const child of node.getChildren()) {
      count += this.countNodes(child);
    }

    return count;
  }

  /**
   * Get all leaf nodes (nodes with no children)
   * @param {TreeNode} node - Starting node
   * @returns {Array<TreeNode>} Array of leaf nodes
   */
  static getLeafNodes(node) {
    const leaves = [];

    if (node.isLeaf()) {
      leaves.push(node);
    } else {
      for (const child of node.getChildren()) {
        leaves.push(...this.getLeafNodes(child));
      }
    }

    return leaves;
  }

  /**
   * Filter nodes by condition using DFS
   * @param {TreeNode} node - Starting node
   * @param {Function} predicate - Filter function(node) => boolean
   * @returns {Array<TreeNode>} Filtered nodes
   */
  static filterNodes(node, predicate) {
    const filtered = [];

    if (typeof predicate === 'function' && predicate(node)) {
      filtered.push(node);
    }

    for (const child of node.getChildren()) {
      filtered.push(...this.filterNodes(child, predicate));
    }

    return filtered;
  }

  /**
   * Get tree statistics
   * @param {TreeNode} node - Root node
   * @returns {Object} Statistics object
   */
  static getStatistics(node) {
    const stats = {
      totalNodes: 0,
      totalLeaves: 0,
      maxDepth: 0,
      avgChildren: 0
    };

    const nodes = [];
    let totalChildren = 0;

    const collectStats = (n, depth) => {
      nodes.push(n);
      stats.totalNodes++;
      stats.maxDepth = Math.max(stats.maxDepth, depth);

      if (n.isLeaf()) {
        stats.totalLeaves++;
      } else {
        totalChildren += n.getChildren().length;
      }

      for (const child of n.getChildren()) {
        collectStats(child, depth + 1);
      }
    };

    collectStats(node, 0);

    const nonLeafNodes = stats.totalNodes - stats.totalLeaves;
    stats.avgChildren = nonLeafNodes > 0 ? (totalChildren / nonLeafNodes).toFixed(2) : 0;

    return stats;
  }
}

module.exports = CategoryTreeTraversal;






