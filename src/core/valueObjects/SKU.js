/**
 * SKU (Stock Keeping Unit) Value Object
 * Encapsulates SKU validation logic
 */
class SKU {
  constructor(value) {
    this.value = value;
    this.validate();
  }

  /**
   * Validate SKU format
   */
  validate() {
    if (!this.value) {
      throw new Error('SKU is required');
    }

    // SKU must be alphanumeric with optional hyphens/underscores
    const skuRegex = /^[A-Z0-9_-]+$/;
    if (!skuRegex.test(this.value)) {
      throw new Error('SKU must contain only uppercase letters, numbers, hyphens, or underscores');
    }

    if (this.value.length < 3 || this.value.length > 50) {
      throw new Error('SKU must be between 3 and 50 characters');
    }
  }

  /**
   * Normalize SKU to uppercase
   * @returns {string} Normalized SKU
   */
  normalize() {
    return this.value.toUpperCase().trim();
  }

  /**
   * Get SKU value
   * @returns {string} SKU value
   */
  getValue() {
    return this.normalize();
  }

  /**
   * Check if two SKUs are equal
   * @param {SKU} other - Other SKU to compare
   * @returns {boolean} True if SKUs are equal
   */
  equals(other) {
    if (!(other instanceof SKU)) {
      return false;
    }
    return this.normalize() === other.normalize();
  }

  toString() {
    return this.getValue();
  }
}

module.exports = SKU;








