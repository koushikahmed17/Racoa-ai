const BaseRepository = require('./BaseRepository');
const { prisma } = require('../config/database');
const Category = require('../core/entities/Category');

/**
 * Category Repository
 * Handles all database operations for Category entity
 */
class CategoryRepository extends BaseRepository {
  constructor() {
    super(prisma, prisma.category);
  }

  /**
   * Create a new category
   * @param {Object} categoryData - Category data
   * @returns {Promise<Category>} Created category entity
   */
  async createCategory(categoryData) {
    const category = await this.create({
      name: categoryData.name,
      slug: categoryData.slug,
      description: categoryData.description || null,
      parentId: categoryData.parentId || null
    });

    return new Category(category);
  }

  /**
   * Update a category
   * @param {string} id - Category ID
   * @param {Object} data - Update data
   * @returns {Promise<Category>} Updated category entity
   */
  async updateCategory(id, data) {
    const category = await this.update(id, data);
    return new Category(category);
  }

  /**
   * Delete a category
   * @param {string} id - Category ID
   * @returns {Promise<Category>} Deleted category entity
   */
  async deleteCategory(id) {
    const category = await this.delete(id);
    return new Category(category);
  }

  /**
   * Find category by ID
   * @param {string} id - Category ID
   * @param {boolean} includeRelations - Include parent and children
   * @returns {Promise<Category|null>} Category entity or null
   */
  async findById(id, includeRelations = false) {
    const options = {};

    if (includeRelations) {
      options.include = {
        parent: true,
        children: true
      };
    }

    const category = await super.findById(id, options);

    if (!category) {
      return null;
    }

    return new Category(category);
  }

  /**
   * Find category by slug
   * @param {string} slug - Category slug
   * @returns {Promise<Category|null>} Category entity or null
   */
  async findBySlug(slug) {
    const category = await this.findOne({ slug });

    if (!category) {
      return null;
    }

    return new Category(category);
  }

  /**
   * Get all categories
   * @param {Object} options - Query options
   * @returns {Promise<Array<Category>>} Array of category entities
   */
  async getAllCategories(options = {}) {
    const categories = await this.findAll({
      orderBy: { name: 'asc' },
      ...options
    });

    return categories.map(category => new Category(category));
  }

  /**
   * Get root categories (no parent)
   * @returns {Promise<Array<Category>>} Array of root categories
   */
  async getRootCategories() {
    const categories = await this.findAll({
      where: { parentId: null },
      include: {
        children: true
      },
      orderBy: { name: 'asc' }
    });

    return categories.map(category => new Category(category));
  }

  /**
   * Get children of a category
   * @param {string} parentId - Parent category ID
   * @returns {Promise<Array<Category>>} Array of child categories
   */
  async getChildren(parentId) {
    const categories = await this.findAll({
      where: { parentId },
      orderBy: { name: 'asc' }
    });

    return categories.map(category => new Category(category));
  }

  /**
   * Get complete category tree
   * Recursively loads all categories with parent-child relationships
   * @returns {Promise<Array<Category>>} Array of root categories with nested children
   */
  async getCategoryTree() {
    // Fetch all categories at once
    const allCategories = await this.findAll({
      orderBy: { name: 'asc' }
    });

    // Create a map for quick lookup
    const categoryMap = new Map();
    const categoryEntities = allCategories.map(cat => new Category(cat));
    
    categoryEntities.forEach(category => {
      categoryMap.set(category.id, category);
    });

    // Build tree structure
    const rootCategories = [];

    categoryEntities.forEach(category => {
      if (category.parentId) {
        // This is a child category
        const parent = categoryMap.get(category.parentId);
        if (parent) {
          parent.addChild(category);
        }
      } else {
        // This is a root category
        rootCategories.push(category);
      }
    });

    return rootCategories;
  }

  /**
   * Get categories by IDs
   * @param {Array<string>} ids - Array of category IDs
   * @returns {Promise<Array<Category>>} Array of category entities
   */
  async getCategoriesByIds(ids) {
    const categories = await this.findAll({
      where: {
        id: {
          in: ids
        }
      }
    });

    return categories.map(category => new Category(category));
  }

  /**
   * Check if slug exists
   * @param {string} slug - Slug to check
   * @param {string} excludeId - Category ID to exclude from check
   * @returns {Promise<boolean>} True if slug exists
   */
  async slugExists(slug, excludeId = null) {
    const where = { slug };
    
    if (excludeId) {
      where.id = { not: excludeId };
    }

    return await this.exists(where);
  }

  /**
   * Check if category has products
   * @param {string} categoryId - Category ID
   * @returns {Promise<boolean>} True if category has products
   */
  async hasProducts(categoryId) {
    const count = await prisma.product.count({
      where: { categoryId }
    });

    return count > 0;
  }

  /**
   * Check if category has children
   * @param {string} categoryId - Category ID
   * @returns {Promise<boolean>} True if category has children
   */
  async hasChildren(categoryId) {
    return await this.exists({ parentId: categoryId });
  }

  /**
   * Get category with product count
   * @param {string} id - Category ID
   * @returns {Promise<Object>} Category with product count
   */
  async getCategoryWithProductCount(id) {
    const category = await this.model.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true }
        }
      }
    });

    if (!category) {
      return null;
    }

    return {
      ...new Category(category).toObject(),
      productCount: category._count.products
    };
  }

  /**
   * Get all categories with product counts
   * @returns {Promise<Array<Object>>} Categories with product counts
   */
  async getAllCategoriesWithProductCount() {
    const categories = await this.model.findMany({
      include: {
        _count: {
          select: { products: true }
        }
      },
      orderBy: { name: 'asc' }
    });

    return categories.map(category => ({
      ...new Category(category).toObject(),
      productCount: category._count.products
    }));
  }

  /**
   * Move category to new parent
   * @param {string} categoryId - Category ID to move
   * @param {string} newParentId - New parent ID (null for root)
   * @returns {Promise<Category>} Updated category
   */
  async moveCategory(categoryId, newParentId) {
    // Validate that we're not creating a circular reference
    if (newParentId) {
      const newParent = await this.findById(newParentId, true);
      const category = await this.findById(categoryId, true);
      
      if (newParent && category) {
        const newParentEntity = new Category(newParent);
        const categoryEntity = new Category(category);
        
        // Check if new parent is a descendant of the category being moved
        if (newParentEntity.isDescendantOf(categoryEntity)) {
          throw new Error('Cannot move category under its own descendant');
        }
      }
    }

    const category = await this.update(categoryId, { parentId: newParentId });
    return new Category(category);
  }
}

module.exports = CategoryRepository;






