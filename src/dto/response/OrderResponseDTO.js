/**
 * OrderResponseDTO
 * Data Transfer Object for order responses
 */
class OrderResponseDTO {
  constructor({
    id,
    userId,
    totalAmount,
    status,
    createdAt,
    updatedAt,
    items = [],
    user = null,
    payment = null
  }) {
    this.id = id;
    this.userId = userId;
    this.totalAmount = totalAmount;
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.items = items;
    this.user = user;
    this.payment = payment;
  }

  /**
   * Create DTO from Order entity
   * @param {Order} order - Order entity
   * @returns {OrderResponseDTO} DTO instance
   */
  static fromEntity(order) {
    return new OrderResponseDTO({
      id: order.id,
      userId: order.userId,
      totalAmount: order.getTotalAmount(),
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items.map(item => ({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.getSubtotal(),
        product: item.product ? {
          id: item.product.id,
          name: item.product.name,
          sku: item.product.sku
        } : null
      })),
      user: order.user ? {
        id: order.user.id,
        name: order.user.name,
        email: order.user.email
      } : null,
      payment: order.payment ? {
        id: order.payment.id,
        status: order.payment.status,
        provider: order.payment.provider,
        transactionId: order.payment.transactionId
      } : null
    });
  }

  /**
   * Create DTO from plain object
   * @param {Object} order - Order object
   * @returns {OrderResponseDTO} DTO instance
   */
  static fromObject(order) {
    return new OrderResponseDTO({
      id: order.id,
      userId: order.userId,
      totalAmount: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items || [],
      user: order.user || null,
      payment: order.payment || null
    });
  }

  /**
   * Convert DTO to plain object
   * @returns {Object} Plain object
   */
  toObject() {
    return {
      id: this.id,
      userId: this.userId,
      totalAmount: this.totalAmount,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      items: this.items,
      user: this.user,
      payment: this.payment
    };
  }

  /**
   * Create array of DTOs from entities
   * @param {Array<Order>} orders - Array of order entities
   * @returns {Array<OrderResponseDTO>} Array of DTOs
   */
  static fromEntities(orders) {
    return orders.map(order => OrderResponseDTO.fromEntity(order));
  }
}

module.exports = OrderResponseDTO;




 * Data Transfer Object for order responses
 */
class OrderResponseDTO {
  constructor({
    id,
    userId,
    totalAmount,
    status,
    createdAt,
    updatedAt,
    items = [],
    user = null,
    payment = null
  }) {
    this.id = id;
    this.userId = userId;
    this.totalAmount = totalAmount;
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.items = items;
    this.user = user;
    this.payment = payment;
  }

  /**
   * Create DTO from Order entity
   * @param {Order} order - Order entity
   * @returns {OrderResponseDTO} DTO instance
   */
  static fromEntity(order) {
    return new OrderResponseDTO({
      id: order.id,
      userId: order.userId,
      totalAmount: order.getTotalAmount(),
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items.map(item => ({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.getSubtotal(),
        product: item.product ? {
          id: item.product.id,
          name: item.product.name,
          sku: item.product.sku
        } : null
      })),
      user: order.user ? {
        id: order.user.id,
        name: order.user.name,
        email: order.user.email
      } : null,
      payment: order.payment ? {
        id: order.payment.id,
        status: order.payment.status,
        provider: order.payment.provider,
        transactionId: order.payment.transactionId
      } : null
    });
  }

  /**
   * Create DTO from plain object
   * @param {Object} order - Order object
   * @returns {OrderResponseDTO} DTO instance
   */
  static fromObject(order) {
    return new OrderResponseDTO({
      id: order.id,
      userId: order.userId,
      totalAmount: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items || [],
      user: order.user || null,
      payment: order.payment || null
    });
  }

  /**
   * Convert DTO to plain object
   * @returns {Object} Plain object
   */
  toObject() {
    return {
      id: this.id,
      userId: this.userId,
      totalAmount: this.totalAmount,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      items: this.items,
      user: this.user,
      payment: this.payment
    };
  }

  /**
   * Create array of DTOs from entities
   * @param {Array<Order>} orders - Array of order entities
   * @returns {Array<OrderResponseDTO>} Array of DTOs
   */
  static fromEntities(orders) {
    return orders.map(order => OrderResponseDTO.fromEntity(order));
  }
}

module.exports = OrderResponseDTO;



