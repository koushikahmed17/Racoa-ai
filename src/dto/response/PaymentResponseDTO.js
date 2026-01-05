/**
 * PaymentResponseDTO
 * Data Transfer Object for payment responses
 */
class PaymentResponseDTO {
  constructor({
    id,
    orderId,
    userId,
    provider,
    transactionId,
    status,
    rawResponse,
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
   * Create DTO from Payment entity
   * @param {Payment} payment - Payment entity
   * @returns {PaymentResponseDTO} DTO instance
   */
  static fromEntity(payment) {
    // Helper to get order total amount safely
    const getOrderTotalAmount = (order) => {
      if (!order) return null;
      
      // If order has getTotalAmount method (Order entity)
      if (typeof order.getTotalAmount === 'function') {
        return order.getTotalAmount();
      }
      
      // If order is a plain object, get total from available fields
      if (order.total !== null && order.total !== undefined) {
        return parseFloat(order.total);
      }
      if (order.totalAmount !== null && order.totalAmount !== undefined) {
        return parseFloat(order.totalAmount);
      }
      
      // Try to calculate from items if available
      if (order.orderItems && Array.isArray(order.orderItems) && order.orderItems.length > 0) {
        const OrderCalculator = require('../../algorithms/calculation/OrderCalculator');
        return OrderCalculator.calculateTotal(
          order.orderItems.map(item => ({
            price: parseFloat(item.price || 0),
            quantity: parseInt(item.quantity || 0)
          }))
        );
      }
      
      return 0;
    };
    
    return new PaymentResponseDTO({
      id: payment.id,
      orderId: payment.orderId,
      userId: payment.userId,
      provider: payment.provider,
      transactionId: payment.transactionId,
      status: payment.status,
      rawResponse: payment.rawResponse,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
      order: payment.order ? {
        id: payment.order.id,
        totalAmount: getOrderTotalAmount(payment.order),
        status: payment.order.status
      } : null,
      user: payment.user ? {
        id: payment.user.id,
        name: payment.user.name,
        email: payment.user.email
      } : null
    });
  }

  /**
   * Create DTO from plain object
   * @param {Object} payment - Payment object
   * @returns {PaymentResponseDTO} DTO instance
   */
  static fromObject(payment) {
    return new PaymentResponseDTO({
      id: payment.id,
      orderId: payment.orderId,
      userId: payment.userId,
      provider: payment.provider,
      transactionId: payment.transactionId,
      status: payment.status,
      rawResponse: payment.rawResponse,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
      order: payment.order || null,
      user: payment.user || null
    });
  }

  /**
   * Convert DTO to plain object
   * @returns {Object} Plain object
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
      order: this.order,
      user: this.user
    };
  }

  /**
   * Create array of DTOs from entities
   * @param {Array<Payment>} payments - Array of payment entities
   * @returns {Array<PaymentResponseDTO>} Array of DTOs
   */
  static fromEntities(payments) {
    return payments.map(payment => PaymentResponseDTO.fromEntity(payment));
  }
}

module.exports = PaymentResponseDTO;




 * Data Transfer Object for payment responses
 */
class PaymentResponseDTO {
  constructor({
    id,
    orderId,
    userId,
    provider,
    transactionId,
    status,
    rawResponse,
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
   * Create DTO from Payment entity
   * @param {Payment} payment - Payment entity
   * @returns {PaymentResponseDTO} DTO instance
   */
  static fromEntity(payment) {
    // Helper to get order total amount safely
    const getOrderTotalAmount = (order) => {
      if (!order) return null;
      
      // If order has getTotalAmount method (Order entity)
      if (typeof order.getTotalAmount === 'function') {
        return order.getTotalAmount();
      }
      
      // If order is a plain object, get total from available fields
      if (order.total !== null && order.total !== undefined) {
        return parseFloat(order.total);
      }
      if (order.totalAmount !== null && order.totalAmount !== undefined) {
        return parseFloat(order.totalAmount);
      }
      
      // Try to calculate from items if available
      if (order.orderItems && Array.isArray(order.orderItems) && order.orderItems.length > 0) {
        const OrderCalculator = require('../../algorithms/calculation/OrderCalculator');
        return OrderCalculator.calculateTotal(
          order.orderItems.map(item => ({
            price: parseFloat(item.price || 0),
            quantity: parseInt(item.quantity || 0)
          }))
        );
      }
      
      return 0;
    };
    
    return new PaymentResponseDTO({
      id: payment.id,
      orderId: payment.orderId,
      userId: payment.userId,
      provider: payment.provider,
      transactionId: payment.transactionId,
      status: payment.status,
      rawResponse: payment.rawResponse,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
      order: payment.order ? {
        id: payment.order.id,
        totalAmount: getOrderTotalAmount(payment.order),
        status: payment.order.status
      } : null,
      user: payment.user ? {
        id: payment.user.id,
        name: payment.user.name,
        email: payment.user.email
      } : null
    });
  }

  /**
   * Create DTO from plain object
   * @param {Object} payment - Payment object
   * @returns {PaymentResponseDTO} DTO instance
   */
  static fromObject(payment) {
    return new PaymentResponseDTO({
      id: payment.id,
      orderId: payment.orderId,
      userId: payment.userId,
      provider: payment.provider,
      transactionId: payment.transactionId,
      status: payment.status,
      rawResponse: payment.rawResponse,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
      order: payment.order || null,
      user: payment.user || null
    });
  }

  /**
   * Convert DTO to plain object
   * @returns {Object} Plain object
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
      order: this.order,
      user: this.user
    };
  }

  /**
   * Create array of DTOs from entities
   * @param {Array<Payment>} payments - Array of payment entities
   * @returns {Array<PaymentResponseDTO>} Array of DTOs
   */
  static fromEntities(payments) {
    return payments.map(payment => PaymentResponseDTO.fromEntity(payment));
  }
}

module.exports = PaymentResponseDTO;



