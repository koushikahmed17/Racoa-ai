const PaymentStatus = require('../../constants/paymentStatus');
const PaymentProvider = require('../../constants/paymentProvider');

/**
 * Payment Entity
 * Represents a payment transaction
 * Encapsulates payment business logic
 */
class Payment {
  constructor({
    id,
    orderId,
    userId,
    provider,
    transactionId,
    status = PaymentStatus.PENDING,
    rawResponse = null,
    createdAt,
    updatedAt,
    order = null,
    user = null
  }) {
    this.id = id;
    this.orderId = orderId;
    this.userId = userId;
    this.provider = provider;
    this.transactionId = transactionId;
    this.status = status;
    this.rawResponse = rawResponse;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.order = order;
    this.user = user;
  }

  /**
   * Check if payment is pending
   * @returns {boolean} True if pending
   */
  isPending() {
    return this.status === PaymentStatus.PENDING;
  }

  /**
   * Check if payment is successful
   * @returns {boolean} True if successful
   */
  isSuccess() {
    return this.status === PaymentStatus.SUCCESS;
  }

  /**
   * Check if payment failed
   * @returns {boolean} True if failed
   */
  isFailed() {
    return this.status === PaymentStatus.FAILED;
  }

  /**
   * Check if payment can be retried
   * Only failed payments can be retried
   * @returns {boolean} True if can be retried
   */
  canRetry() {
    return this.isFailed();
  }

  /**
   * Validate payment
   * @returns {Object} Validation result {isValid: boolean, errors: string[]}
   */
  validate() {
    const errors = [];

    if (!this.orderId) {
      errors.push('Order ID is required');
    }

    if (!this.userId) {
      errors.push('User ID is required');
    }

    if (!this.provider) {
      errors.push('Payment provider is required');
    }

    const validProviders = [PaymentProvider.STRIPE, PaymentProvider.BKASH];
    if (this.provider && !validProviders.includes(this.provider)) {
      errors.push(`Invalid payment provider: ${this.provider}`);
    }

    const validStatuses = [PaymentStatus.PENDING, PaymentStatus.SUCCESS, PaymentStatus.FAILED];
    if (this.status && !validStatuses.includes(this.status)) {
      errors.push(`Invalid payment status: ${this.status}`);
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
      userId: this.userId,
      provider: this.provider,
      transactionId: this.transactionId,
      status: this.status,
      rawResponse: this.rawResponse,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      order: this.order ? {
        id: this.order.id,
        totalAmount: typeof this.order.getTotalAmount === 'function' 
          ? this.order.getTotalAmount() 
          : (this.order.total || this.order.totalAmount || 0),
        status: this.order.status
      } : null,
      user: this.user ? {
        id: this.user.id,
        name: this.user.name,
        email: this.user.email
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

module.exports = Payment;





/**
 * Payment Entity
 * Represents a payment transaction
 * Encapsulates payment business logic
 */
class Payment {
  constructor({
    id,
    orderId,
    userId,
    provider,
    transactionId,
    status = PaymentStatus.PENDING,
    rawResponse = null,
    createdAt,
    updatedAt,
    order = null,
    user = null
  }) {
    this.id = id;
    this.orderId = orderId;
    this.userId = userId;
    this.provider = provider;
    this.transactionId = transactionId;
    this.status = status;
    this.rawResponse = rawResponse;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.order = order;
    this.user = user;
  }

  /**
   * Check if payment is pending
   * @returns {boolean} True if pending
   */
  isPending() {
    return this.status === PaymentStatus.PENDING;
  }

  /**
   * Check if payment is successful
   * @returns {boolean} True if successful
   */
  isSuccess() {
    return this.status === PaymentStatus.SUCCESS;
  }

  /**
   * Check if payment failed
   * @returns {boolean} True if failed
   */
  isFailed() {
    return this.status === PaymentStatus.FAILED;
  }

  /**
   * Check if payment can be retried
   * Only failed payments can be retried
   * @returns {boolean} True if can be retried
   */
  canRetry() {
    return this.isFailed();
  }

  /**
   * Validate payment
   * @returns {Object} Validation result {isValid: boolean, errors: string[]}
   */
  validate() {
    const errors = [];

    if (!this.orderId) {
      errors.push('Order ID is required');
    }

    if (!this.userId) {
      errors.push('User ID is required');
    }

    if (!this.provider) {
      errors.push('Payment provider is required');
    }

    const validProviders = [PaymentProvider.STRIPE, PaymentProvider.BKASH];
    if (this.provider && !validProviders.includes(this.provider)) {
      errors.push(`Invalid payment provider: ${this.provider}`);
    }

    const validStatuses = [PaymentStatus.PENDING, PaymentStatus.SUCCESS, PaymentStatus.FAILED];
    if (this.status && !validStatuses.includes(this.status)) {
      errors.push(`Invalid payment status: ${this.status}`);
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
      userId: this.userId,
      provider: this.provider,
      transactionId: this.transactionId,
      status: this.status,
      rawResponse: this.rawResponse,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      order: this.order ? {
        id: this.order.id,
        totalAmount: typeof this.order.getTotalAmount === 'function' 
          ? this.order.getTotalAmount() 
          : (this.order.total || this.order.totalAmount || 0),
        status: this.order.status
      } : null,
      user: this.user ? {
        id: this.user.id,
        name: this.user.name,
        email: this.user.email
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

module.exports = Payment;



