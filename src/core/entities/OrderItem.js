const OrderCalculator = require('../../algorithms/calculation/OrderCalculator');

/**
 * OrderItem Entity
 * Represents a single item in an order
 * Encapsulates order item business logic and calculations
 */
class OrderItem {
  constructor({
    id,
    orderId,
    productId,
    quantity,
    price,
    subtotal = null,
    createdAt,
    updatedAt,
    product = null
  }) {
    this.id = id;
    this.orderId = orderId;
    this.productId = productId;
    this.quantity = parseInt(quantity);
    this.price = parseFloat(price);
    this.subtotal = subtotal !== null ? parseFloat(subtotal) : null;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.product = product;

    // Calculate subtotal if not provided
    if (this.subtotal === null && this.price !== null && this.quantity !== null) {
      this.calculateSubtotal();
    }
  }

  /**
   * Calculate subtotal using OrderCalculator algorithm
   * Subtotal = price × quantity
   */
  calculateSubtotal() {
    this.subtotal = OrderCalculator.calculateSubtotal(this.price, this.quantity);
    return this.subtotal;
  }

  /**
   * Get subtotal (calculate if not set)
   * @returns {number} Subtotal amount
   */
  getSubtotal() {
    if (this.subtotal === null) {
      this.calculateSubtotal();
    }
    return this.subtotal;
  }

  /**
   * Validate order item
   * @returns {Object} Validation result {isValid: boolean, errors: string[]}
   */
  validate() {
    const errors = [];

    if (!this.productId) {
      errors.push('Product ID is required');
    }

    if (!Number.isInteger(this.quantity) || this.quantity <= 0) {
      errors.push('Quantity must be a positive integer');
    }

    if (typeof this.price !== 'number' || this.price < 0) {
      errors.push('Price must be a non-negative number');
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
  toObject() {
    return {
      id: this.id,
      orderId: this.orderId,
      productId: this.productId,
      quantity: this.quantity,
      price: this.price,
      subtotal: this.getSubtotal(),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      product: this.product ? {
        id: this.product.id,
        name: this.product.name,
        sku: this.product.sku
      } : null
    };
  }

  /**
   * Convert to JSON
   * @returns {Object} JSON representation
   */
  toJSON() {
    return this.toObject();
  }
}

module.exports = OrderItem;




/**
 * OrderItem Entity
 * Represents a single item in an order
 * Encapsulates order item business logic and calculations
 */
class OrderItem {
  constructor({
    id,
    orderId,
    productId,
    quantity,
    price,
    subtotal = null,
    createdAt,
    updatedAt,
    product = null
  }) {
    this.id = id;
    this.orderId = orderId;
    this.productId = productId;
    this.quantity = parseInt(quantity);
    this.price = parseFloat(price);
    this.subtotal = subtotal !== null ? parseFloat(subtotal) : null;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.product = product;

    // Calculate subtotal if not provided
    if (this.subtotal === null && this.price !== null && this.quantity !== null) {
      this.calculateSubtotal();
    }
  }

  /**
   * Calculate subtotal using OrderCalculator algorithm
   * Subtotal = price × quantity
   */
  calculateSubtotal() {
    this.subtotal = OrderCalculator.calculateSubtotal(this.price, this.quantity);
    return this.subtotal;
  }

  /**
   * Get subtotal (calculate if not set)
   * @returns {number} Subtotal amount
   */
  getSubtotal() {
    if (this.subtotal === null) {
      this.calculateSubtotal();
    }
    return this.subtotal;
  }

  /**
   * Validate order item
   * @returns {Object} Validation result {isValid: boolean, errors: string[]}
   */
  validate() {
    const errors = [];

    if (!this.productId) {
      errors.push('Product ID is required');
    }

    if (!Number.isInteger(this.quantity) || this.quantity <= 0) {
      errors.push('Quantity must be a positive integer');
    }

    if (typeof this.price !== 'number' || this.price < 0) {
      errors.push('Price must be a non-negative number');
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
  toObject() {
    return {
      id: this.id,
      orderId: this.orderId,
      productId: this.productId,
      quantity: this.quantity,
      price: this.price,
      subtotal: this.getSubtotal(),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      product: this.product ? {
        id: this.product.id,
        name: this.product.name,
        sku: this.product.sku
      } : null
    };
  }

  /**
   * Convert to JSON
   * @returns {Object} JSON representation
   */
  toJSON() {
    return this.toObject();
  }
}

module.exports = OrderItem;




