/**
 * TreeNode
 * Represents a node in a tree structure for DFS traversal
 * Used for category tree representation
 */
class TreeNode {
  constructor(id, data = {}, children = []) {
    this.id = id;
    this.data = data;
    this.children = children;
  }

  /**
   * Add a child node
   * @param {TreeNode} child - Child node to add
   */
  addChild(child) {
    if (!(child instanceof TreeNode)) {
      throw new Error('Child must be an instance of TreeNode');
    }
    
    if (!this.hasChild(child.id)) {
      this.children.push(child);
    }
  }

  /**
   * Remove a child node by ID
   * @param {string} childId - ID of child to remove
   * @returns {boolean} True if child was removed
   */
  removeChild(childId) {
    const initialLength = this.children.length;
    this.children = this.children.filter(child => child.id !== childId);
    return this.children.length < initialLength;
  }

  /**
   * Check if node has a specific child
   * @param {string} childId - Child ID to check
   * @returns {boolean} True if child exists
   */
  hasChild(childId) {
    return this.children.some(child => child.id === childId);
  }

  /**
   * Check if node has any children
   * @returns {boolean} True if node has children
   */
  hasChildren() {
    return this.children.length > 0;
  }

  /**
   * Check if node is a leaf (no children)
   * @returns {boolean} True if leaf node
   */
  isLeaf() {
    return !this.hasChildren();
  }

  /**
   * Get child by ID
   * @param {string} childId - Child ID
   * @returns {TreeNode|null} Child node or null
   */
  getChild(childId) {
    return this.children.find(child => child.id === childId) || null;
  }

  /**
   * Get all children
   * @returns {Array<TreeNode>} Array of child nodes
   */
  getChildren() {
    return this.children;
  }

  /**
   * Get data value by key
   * @param {string} key - Data key
   * @param {*} defaultValue - Default value if key not found
   * @returns {*} Data value
   */
  getData(key, defaultValue = null) {
    return this.data[key] !== undefined ? this.data[key] : defaultValue;
  }

  /**
   * Set data value
   * @param {string} key - Data key
   * @param {*} value - Data value
   */
  setData(key, value) {
    this.data[key] = value;
  }

  /**
   * Count total descendants (all children and their children)
   * @returns {number} Number of descendants
   */
  countDescendants() {
    let count = this.children.length;
    
    for (const child of this.children) {
      count += child.countDescendants();
    }
    
    return count;
  }

  /**
   * Get node depth (distance from root, assuming this is the tree)
   * @returns {number} Maximum depth of tree
   */
  getDepth() {
    if (this.isLeaf()) {
      return 0;
    }
    
    let maxChildDepth = 0;
    for (const child of this.children) {
      const childDepth = child.getDepth();
      maxChildDepth = Math.max(maxChildDepth, childDepth);
    }
    
    return maxChildDepth + 1;
  }

  /**
   * Convert node to plain object
   * @param {boolean} includeChildren - Include children in output
   * @returns {Object} Plain object representation
   */
  toObject(includeChildren = true) {
    const obj = {
      id: this.id,
      data: this.data
    };

    if (includeChildren) {
      obj.children = this.children.map(child => child.toObject(true));
    }

    return obj;
  }

  /**
   * Create TreeNode from Category entity
   * @param {Category} category - Category entity
   * @returns {TreeNode} TreeNode instance
   */
  static fromCategory(category) {
    const node = new TreeNode(category.id, {
      name: category.name,
      slug: category.slug,
      description: category.description,
      parentId: category.parentId
    });

    if (category.children && category.children.length > 0) {
      for (const child of category.children) {
        node.addChild(TreeNode.fromCategory(child));
      }
    }

    return node;
  }

  /**
   * Build tree from flat array of categories
   * @param {Array<Object>} categories - Flat array of category objects
   * @returns {Array<TreeNode>} Array of root nodes
   */
  static buildTree(categories) {
    const nodeMap = new Map();
    const rootNodes = [];

    // First pass: create all nodes
    categories.forEach(category => {
      const node = new TreeNode(category.id, {
        name: category.name,
        slug: category.slug,
        description: category.description,
        parentId: category.parentId
      });
      nodeMap.set(category.id, node);
    });

    // Second pass: build parent-child relationships
    categories.forEach(category => {
      const node = nodeMap.get(category.id);
      
      if (category.parentId) {
        const parent = nodeMap.get(category.parentId);
        if (parent) {
          parent.addChild(node);
        }
      } else {
        // Root node
        rootNodes.push(node);
      }
    });

    return rootNodes;
  }
}

module.exports = TreeNode;






