/**
 * ProductResponseDTO
 * Data Transfer Object for product responses
 */
class ProductResponseDTO {
  constructor({ 
    id, 
    name, 
    description, 
    sku, 
    price, 
    stock, 
    status, 
    categoryId,
    category,
    images,
    isAvailable,
    createdAt, 
    updatedAt 
  }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.sku = sku;
    this.price = price;
    this.stock = stock;
    this.status = status;
    this.categoryId = categoryId;
    this.category = category;
    this.images = images || [];
    this.isAvailable = isAvailable;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  /**
   * Create DTO from Product entity
   * @param {Product} product - Product entity
   * @returns {ProductResponseDTO} DTO instance
   */
  static fromEntity(product) {
    return new ProductResponseDTO({
      id: product.id,
      name: product.name,
      description: product.description,
      sku: product.getSKU(),
      price: product.getPrice(),
      stock: product.stock,
      status: product.status,
      categoryId: product.categoryId,
      category: product.category ? {
        id: product.category.id,
        name: product.category.name,
        slug: product.category.slug
      } : null,
      images: product.images,
      isAvailable: product.isAvailable(),
      createdAt: product.createdAt,
      updatedAt: product.updatedAt
    });
  }

  /**
   * Create DTO from plain object
   * @param {Object} product - Product object
   * @returns {ProductResponseDTO} DTO instance
   */
  static fromObject(product) {
    return new ProductResponseDTO({
      id: product.id,
      name: product.name,
      description: product.description,
      sku: product.sku,
      price: product.price,
      stock: product.stock,
      status: product.status,
      categoryId: product.categoryId,
      category: product.category ? {
        id: product.category.id,
        name: product.category.name,
        slug: product.category.slug
      } : null,
      images: product.images,
      isAvailable: product.isAvailable,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt
    });
  }

  /**
   * Create DTO for public view (hide sensitive data for non-active products)
   * @param {Product} product - Product entity
   * @returns {ProductResponseDTO|null} DTO instance or null if not active
   */
  static forPublic(product) {
    if (!product.isActive()) {
      return null;
    }

    return ProductResponseDTO.fromEntity(product);
  }

  /**
   * Convert DTO to plain object
   * @returns {Object} Plain object
   */
  toObject() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      sku: this.sku,
      price: this.price,
      stock: this.stock,
      status: this.status,
      categoryId: this.categoryId,
      category: this.category,
      images: this.images,
      isAvailable: this.isAvailable,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  /**
   * Convert DTO to summary object (minimal data for lists)
   * @returns {Object} Summary object
   */
  toSummary() {
    return {
      id: this.id,
      name: this.name,
      sku: this.sku,
      price: this.price,
      stock: this.stock,
      status: this.status,
      images: this.images.length > 0 ? [this.images[0]] : [],
      isAvailable: this.isAvailable
    };
  }

  /**
   * Create array of DTOs from entities
   * @param {Array<Product>} products - Array of product entities
   * @returns {Array<ProductResponseDTO>} Array of DTOs
   */
  static fromEntities(products) {
    return products.map(product => ProductResponseDTO.fromEntity(product));
  }

  /**
   * Create array of DTOs from objects
   * @param {Array<Object>} products - Array of product objects
   * @returns {Array<ProductResponseDTO>} Array of DTOs
   */
  static fromObjects(products) {
    return products.map(product => ProductResponseDTO.fromObject(product));
  }
}

module.exports = ProductResponseDTO;






