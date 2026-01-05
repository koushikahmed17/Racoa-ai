/**
 * CreateOrderDTO
 * Data Transfer Object for order creation requests
 */
class CreateOrderDTO {
  constructor({ items }) {
    this.items = Array.isArray(items) ? items : [];
  }

  /**
   * Create DTO from request body
   * @param {Object} body - Request body
   * @returns {CreateOrderDTO} DTO instance
   */
  static fromRequest(body) {
    return new CreateOrderDTO({
      items: body.items || []
    });
  }

  /**
   * Validate DTO
   * @returns {Object} Validation result {isValid: boolean, errors: string[]}
   */
  validate() {
    const errors = [];

    if (!Array.isArray(this.items) || this.items.length === 0) {
      errors.push('Order must have at least one item');
    }

    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];

      if (!item.productId) {
        errors.push(`Item ${i + 1}: Product ID is required`);
      }

      if (!item.quantity || !Number.isInteger(parseInt(item.quantity)) || parseInt(item.quantity) <= 0) {
        errors.push(`Item ${i + 1}: Quantity must be a positive integer`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Convert to plain object
   * @returns {Object} Plain object
   */
  toObject() {
    return {
      items: this.items
    };
  }
}

module.exports = CreateOrderDTO;



 * CreateOrderDTO
 * Data Transfer Object for order creation requests
 */
class CreateOrderDTO {
  constructor({ items }) {
    this.items = Array.isArray(items) ? items : [];
  }

  /**
   * Create DTO from request body
   * @param {Object} body - Request body
   * @returns {CreateOrderDTO} DTO instance
   */
  static fromRequest(body) {
    return new CreateOrderDTO({
      items: body.items || []
    });
  }

  /**
   * Validate DTO
   * @returns {Object} Validation result {isValid: boolean, errors: string[]}
   */
  validate() {
    const errors = [];

    if (!Array.isArray(this.items) || this.items.length === 0) {
      errors.push('Order must have at least one item');
    }

    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];

      if (!item.productId) {
        errors.push(`Item ${i + 1}: Product ID is required`);
      }

      if (!item.quantity || !Number.isInteger(parseInt(item.quantity)) || parseInt(item.quantity) <= 0) {
        errors.push(`Item ${i + 1}: Quantity must be a positive integer`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Convert to plain object
   * @returns {Object} Plain object
   */
  toObject() {
    return {
      items: this.items
    };
  }
}

module.exports = CreateOrderDTO;




