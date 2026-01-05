/**
 * Money Value Object
 * Encapsulates currency amount with validation and operations
 */
class Money {
  constructor(amount, currency = 'USD') {
    this.amount = parseFloat(amount);
    this.currency = currency.toUpperCase();
    this.validate();
  }

  /**
   * Validate money value
   */
  validate() {
    if (isNaN(this.amount)) {
      throw new Error('Amount must be a valid number');
    }

    if (this.amount < 0) {
      throw new Error('Amount cannot be negative');
    }

    if (!this.currency || this.currency.length !== 3) {
      throw new Error('Invalid currency code');
    }
  }

  /**
   * Add two money values
   * @param {Money} other - Other money value
   * @returns {Money} New money instance with sum
   */
  add(other) {
    this.assertSameCurrency(other);
    return new Money(this.amount + other.amount, this.currency);
  }

  /**
   * Subtract two money values
   * @param {Money} other - Other money value
   * @returns {Money} New money instance with difference
   */
  subtract(other) {
    this.assertSameCurrency(other);
    return new Money(this.amount - other.amount, this.currency);
  }

  /**
   * Multiply money by a factor
   * @param {number} factor - Multiplication factor
   * @returns {Money} New money instance
   */
  multiply(factor) {
    return new Money(this.amount * factor, this.currency);
  }

  /**
   * Divide money by a divisor
   * @param {number} divisor - Division divisor
   * @returns {Money} New money instance
   */
  divide(divisor) {
    if (divisor === 0) {
      throw new Error('Cannot divide by zero');
    }
    return new Money(this.amount / divisor, this.currency);
  }

  /**
   * Check if two money values are equal
   * @param {Money} other - Other money value
   * @returns {boolean} True if equal
   */
  equals(other) {
    if (!(other instanceof Money)) {
      return false;
    }
    return (
      this.amount === other.amount &&
      this.currency === other.currency
    );
  }

  /**
   * Check if this money is greater than other
   * @param {Money} other - Other money value
   * @returns {boolean} True if greater
   */
  greaterThan(other) {
    this.assertSameCurrency(other);
    return this.amount > other.amount;
  }

  /**
   * Check if this money is less than other
   * @param {Money} other - Other money value
   * @returns {boolean} True if less
   */
  lessThan(other) {
    this.assertSameCurrency(other);
    return this.amount < other.amount;
  }

  /**
   * Assert that two money values have the same currency
   * @param {Money} other - Other money value
   */
  assertSameCurrency(other) {
    if (this.currency !== other.currency) {
      throw new Error('Cannot operate on different currencies');
    }
  }

  /**
   * Get formatted amount (2 decimal places)
   * @returns {number} Formatted amount
   */
  getAmount() {
    return parseFloat(this.amount.toFixed(2));
  }

  /**
   * Get currency code
   * @returns {string} Currency code
   */
  getCurrency() {
    return this.currency;
  }

  /**
   * Format money as string
   * @returns {string} Formatted money string
   */
  toString() {
    return `${this.currency} ${this.getAmount().toFixed(2)}`;
  }

  /**
   * Convert to plain object
   * @returns {Object} Plain object representation
   */
  toJSON() {
    return {
      amount: this.getAmount(),
      currency: this.currency
    };
  }
}

module.exports = Money;








