const SKU = require('../valueObjects/SKU');
const Money = require('../valueObjects/Money');
const ProductStatus = require('../../constants/productStatus');

/**
 * Product Entity
 * Encapsulates product business logic
 */
class Product {
  constructor({ 
    id, 
    name, 
    description, 
    sku, 
    price, 
    stock = 0, 
    status = ProductStatus.DRAFT,
    categoryId = null,
    images = [],
    createdAt, 
    updatedAt 
  }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.sku = sku instanceof SKU ? sku : new SKU(sku);
    this.price = price instanceof Money ? price : new Money(price);
    this.stock = parseInt(stock);
    this.status = status;
    this.categoryId = categoryId;
    this.images = Array.isArray(images) ? images : [];
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  /**
   * Check if product is active
   * @returns {boolean} True if product is active
   */
  isActive() {
    return this.status === ProductStatus.ACTIVE;
  }

  /**
   * Check if product is available for purchase
   * @returns {boolean} True if available
   */
  isAvailable() {
    return this.isActive() && this.isInStock();
  }

  /**
   * Check if product is in stock
   * @returns {boolean} True if in stock
   */
  isInStock() {
    return this.stock > 0;
  }

  /**
   * Check if requested quantity is available
   * @param {number} quantity - Requested quantity
   * @returns {boolean} True if available
   */
  hasAvailableStock(quantity) {
    return this.stock >= quantity;
  }

  /**
   * Reduce stock by quantity
   * @param {number} quantity - Quantity to reduce
   * @throws {Error} If insufficient stock
   */
  reduceStock(quantity) {
    if (!this.hasAvailableStock(quantity)) {
      throw new Error(`Insufficient stock. Available: ${this.stock}, Requested: ${quantity}`);
    }
    this.stock -= quantity;
  }

  /**
   * Increase stock by quantity
   * @param {number} quantity - Quantity to add
   */
  increaseStock(quantity) {
    if (quantity < 0) {
      throw new Error('Quantity must be positive');
    }
    this.stock += quantity;
  }

  /**
   * Activate product
   * @throws {Error} If product is out of stock
   */
  activate() {
    if (!this.isInStock()) {
      throw new Error('Cannot activate product with zero stock');
    }
    this.status = ProductStatus.ACTIVE;
  }

  /**
   * Deactivate product (soft delete)
   */
  deactivate() {
    this.status = ProductStatus.INACTIVE;
  }

  /**
   * Mark product as discontinued
   */
  discontinue() {
    this.status = ProductStatus.DISCONTINUED;
  }

  /**
   * Get product price amount
   * @returns {number} Price amount
   */
  getPrice() {
    return this.price.getAmount();
  }

  /**
   * Get product SKU value
   * @returns {string} SKU value
   */
  getSKU() {
    return this.sku.getValue();
  }

  /**
   * Calculate total price for quantity
   * @param {number} quantity - Quantity
   * @returns {Money} Total price as Money object
   */
  calculateTotalPrice(quantity) {
    return this.price.multiply(quantity);
  }

  /**
   * Add image to product
   * @param {string} imageUrl - Image URL
   */
  addImage(imageUrl) {
    if (!this.images.includes(imageUrl)) {
      this.images.push(imageUrl);
    }
  }

  /**
   * Remove image from product
   * @param {string} imageUrl - Image URL
   */
  removeImage(imageUrl) {
    this.images = this.images.filter(img => img !== imageUrl);
  }

  /**
   * Validate product for activation
   * @returns {Object} Validation result {isValid, errors}
   */
  validateForActivation() {
    const errors = [];

    if (!this.name || this.name.trim().length === 0) {
      errors.push('Product name is required');
    }

    if (!this.sku) {
      errors.push('Product SKU is required');
    }

    if (!this.price || this.price.getAmount() <= 0) {
      errors.push('Product price must be greater than zero');
    }

    if (!this.isInStock()) {
      errors.push('Product must have stock available');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Convert to plain object
   * @returns {Object} Plain object representation
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      sku: this.getSKU(),
      price: this.getPrice(),
      stock: this.stock,
      status: this.status,
      categoryId: this.categoryId,
      images: this.images,
      isAvailable: this.isAvailable(),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  /**
   * Convert to object including all properties
   * @returns {Object} Complete object representation
   */
  toObject() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      sku: this.getSKU(),
      price: this.getPrice(),
      stock: this.stock,
      status: this.status,
      categoryId: this.categoryId,
      images: this.images,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Product;






