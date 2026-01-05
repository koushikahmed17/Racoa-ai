/**
 * PaymentRequestDTO
 * Data Transfer Object for payment initiation requests
 */
class PaymentRequestDTO {
  constructor({ orderId, provider, metadata }) {
    this.orderId = orderId;
    this.provider = provider;
    this.metadata = metadata || {};
  }

  /**
   * Create DTO from request body
   * @param {Object} body - Request body
   * @returns {PaymentRequestDTO} DTO instance
   */
  static fromRequest(body) {
    return new PaymentRequestDTO({
      orderId: body.orderId,
      provider: body.provider,
      metadata: body.metadata || {}
    });
  }

  /**
   * Validate DTO
   * @returns {Object} Validation result {isValid: boolean, errors: string[]}
   */
  validate() {
    const errors = [];

    if (!this.orderId) {
      errors.push('Order ID is required');
    }

    if (!this.provider) {
      errors.push('Payment provider is required');
    }

    const validProviders = ['STRIPE', 'BKASH'];
    if (this.provider && !validProviders.includes(this.provider.toUpperCase())) {
      errors.push(`Invalid payment provider. Must be one of: ${validProviders.join(', ')}`);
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
      orderId: this.orderId,
      provider: this.provider,
      metadata: this.metadata
    };
  }
}

module.exports = PaymentRequestDTO;



 * PaymentRequestDTO
 * Data Transfer Object for payment initiation requests
 */
class PaymentRequestDTO {
  constructor({ orderId, provider, metadata }) {
    this.orderId = orderId;
    this.provider = provider;
    this.metadata = metadata || {};
  }

  /**
   * Create DTO from request body
   * @param {Object} body - Request body
   * @returns {PaymentRequestDTO} DTO instance
   */
  static fromRequest(body) {
    return new PaymentRequestDTO({
      orderId: body.orderId,
      provider: body.provider,
      metadata: body.metadata || {}
    });
  }

  /**
   * Validate DTO
   * @returns {Object} Validation result {isValid: boolean, errors: string[]}
   */
  validate() {
    const errors = [];

    if (!this.orderId) {
      errors.push('Order ID is required');
    }

    if (!this.provider) {
      errors.push('Payment provider is required');
    }

    const validProviders = ['STRIPE', 'BKASH'];
    if (this.provider && !validProviders.includes(this.provider.toUpperCase())) {
      errors.push(`Invalid payment provider. Must be one of: ${validProviders.join(', ')}`);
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
      orderId: this.orderId,
      provider: this.provider,
      metadata: this.metadata
    };
  }
}

module.exports = PaymentRequestDTO;




