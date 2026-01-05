/**
 * Category Entity
 * Encapsulates category business logic and tree structure helpers
 */
class Category {
  constructor({ 
    id, 
    name, 
    slug, 
    description = null, 
    parentId = null, 
    createdAt, 
    updatedAt,
    parent = null,
    children = []
  }) {
    this.id = id;
    this.name = name;
    this.slug = slug;
    this.description = description;
    this.parentId = parentId;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.parent = parent;
    this.children = children;
  }

  /**
   * Check if category is root (has no parent)
   * @returns {boolean} True if root category
   */
  isRoot() {
    return this.parentId === null;
  }

  /**
   * Check if category has children
   * @returns {boolean} True if has children
   */
  hasChildren() {
    return this.children && this.children.length > 0;
  }

  /**
   * Check if category is leaf node (has no children)
   * @returns {boolean} True if leaf node
   */
  isLeaf() {
    return !this.hasChildren();
  }

  /**
   * Get depth level in tree (0 for root)
   * @returns {number} Depth level
   */
  getDepth() {
    let depth = 0;
    let current = this.parent;
    
    while (current) {
      depth++;
      current = current.parent;
    }
    
    return depth;
  }

  /**
   * Get all ancestor IDs (from root to parent)
   * @returns {Array<string>} Array of ancestor IDs
   */
  getAncestorIds() {
    const ancestors = [];
    let current = this.parent;
    
    while (current) {
      ancestors.unshift(current.id);
      current = current.parent;
    }
    
    return ancestors;
  }

  /**
   * Get all descendant IDs (children and their children)
   * Uses DFS traversal
   * @returns {Array<string>} Array of descendant IDs
   */
  getDescendantIds() {
    const descendants = [];
    
    const traverse = (category) => {
      if (category.children) {
        for (const child of category.children) {
          descendants.push(child.id);
          traverse(child);
        }
      }
    };
    
    traverse(this);
    return descendants;
  }

  /**
   * Get full category path (e.g., "Electronics > Computers > Laptops")
   * @param {string} separator - Path separator
   * @returns {string} Full category path
   */
  getPath(separator = ' > ') {
    const path = [];
    let current = this;
    
    while (current) {
      path.unshift(current.name);
      current = current.parent;
    }
    
    return path.join(separator);
  }

  /**
   * Add child category
   * @param {Category} child - Child category
   */
  addChild(child) {
    if (!this.children) {
      this.children = [];
    }
    
    if (!this.children.find(c => c.id === child.id)) {
      this.children.push(child);
      child.parent = this;
      child.parentId = this.id;
    }
  }

  /**
   * Remove child category
   * @param {string} childId - Child category ID
   */
  removeChild(childId) {
    if (this.children) {
      this.children = this.children.filter(c => c.id !== childId);
    }
  }

  /**
   * Check if this category is ancestor of another
   * @param {Category} category - Category to check
   * @returns {boolean} True if ancestor
   */
  isAncestorOf(category) {
    let current = category.parent;
    
    while (current) {
      if (current.id === this.id) {
        return true;
      }
      current = current.parent;
    }
    
    return false;
  }

  /**
   * Check if this category is descendant of another
   * @param {Category} category - Category to check
   * @returns {boolean} True if descendant
   */
  isDescendantOf(category) {
    return category.isAncestorOf(this);
  }

  /**
   * Count total descendants
   * @returns {number} Number of descendants
   */
  countDescendants() {
    let count = 0;
    
    const traverse = (category) => {
      if (category.children) {
        count += category.children.length;
        for (const child of category.children) {
          traverse(child);
        }
      }
    };
    
    traverse(this);
    return count;
  }

  /**
   * Convert to plain object (without circular references)
   * @param {boolean} includeChildren - Include children in output
   * @returns {Object} Plain object representation
   */
  toJSON(includeChildren = false) {
    const obj = {
      id: this.id,
      name: this.name,
      slug: this.slug,
      description: this.description,
      parentId: this.parentId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };

    if (includeChildren && this.children) {
      obj.children = this.children.map(child => child.toJSON(true));
    }

    return obj;
  }

  /**
   * Convert to object for database storage
   * @returns {Object} Object for database
   */
  toObject() {
    return {
      id: this.id,
      name: this.name,
      slug: this.slug,
      description: this.description,
      parentId: this.parentId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Category;






