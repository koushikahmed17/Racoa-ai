/**
 * Email Value Object
 * Encapsulates email validation logic
 */
class Email {
  constructor(value) {
    this.value = value;
    this.validate();
  }

  /**
   * Validate email format
   */
  validate() {
    if (!this.value) {
      throw new Error('Email is required');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.value)) {
      throw new Error('Invalid email format');
    }
  }

  /**
   * Normalize email to lowercase
   * @returns {string} Normalized email
   */
  normalize() {
    return this.value.toLowerCase().trim();
  }

  /**
   * Get email value
   * @returns {string} Email value
   */
  getValue() {
    return this.normalize();
  }

  /**
   * Check if two emails are equal
   * @param {Email} other - Other email to compare
   * @returns {boolean} True if emails are equal
   */
  equals(other) {
    if (!(other instanceof Email)) {
      return false;
    }
    return this.normalize() === other.normalize();
  }

  toString() {
    return this.getValue();
  }
}

module.exports = Email;








