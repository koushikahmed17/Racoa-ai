/**
 * CreateProductDTO
 * Data Transfer Object for product creation requests
 */
class CreateProductDTO {
  constructor({ name, description, sku, price, stock, status, categoryId, images }) {
    this.name = name;
    this.description = description || null;
    this.sku = sku;
    this.price = parseFloat(price);
    this.stock = parseInt(stock) || 0;
    this.status = status || 'DRAFT';
    this.categoryId = categoryId || null;
    this.images = Array.isArray(images) ? images : [];
  }

  /**
   * Create DTO from request body
   * @param {Object} body - Request body
   * @returns {CreateProductDTO} DTO instance
   */
  static fromRequest(body) {
    return new CreateProductDTO({
      name: body.name,
      description: body.description,
      sku: body.sku,
      price: body.price,
      stock: body.stock,
      status: body.status,
      categoryId: body.categoryId,
      images: body.images
    });
  }

  /**
   * Validate DTO
   * @returns {Object} Validation result {isValid, errors}
   */
  validate() {
    const errors = [];

    if (!this.name || this.name.trim().length === 0) {
      errors.push('Product name is required');
    }

    if (this.name && this.name.length > 200) {
      errors.push('Product name must not exceed 200 characters');
    }

    if (!this.sku || this.sku.trim().length === 0) {
      errors.push('SKU is required');
    }

    if (this.price === undefined || this.price === null || isNaN(this.price)) {
      errors.push('Price is required and must be a number');
    }

    if (this.price < 0) {
      errors.push('Price cannot be negative');
    }

    if (this.stock < 0) {
      errors.push('Stock cannot be negative');
    }

    const validStatuses = ['ACTIVE', 'INACTIVE', 'OUT_OF_STOCK', 'DISCONTINUED', 'DRAFT'];
    if (this.status && !validStatuses.includes(this.status)) {
      errors.push('Invalid status value');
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
      name: this.name,
      description: this.description,
      sku: this.sku,
      price: this.price,
      stock: this.stock,
      status: this.status,
      categoryId: this.categoryId,
      images: this.images
    };
  }
}

module.exports = CreateProductDTO;






