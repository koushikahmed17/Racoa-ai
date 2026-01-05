const OrderCalculator = require('../../algorithms/calculation/OrderCalculator');
const OrderItem = require('./OrderItem');
const OrderStatus = require('../../constants/orderStatus');

/**
 * Order Entity
 * Represents an order with multiple items
 * Encapsulates order business logic and calculations
 */
class Order {
  constructor(data = {}) {
    // Handle both object destructuring and direct object passing
    const {
      id,
      userId,
      subtotal,
      tax,
      total,
      totalAmount, // For backward compatibility
      status = OrderStatus.PENDING,
      createdAt,
      updatedAt,
      orderItems = [],
      user = null,
      payment = null
    } = data;
    this.id = id;
    this.userId = userId;
    
    // Helper function to convert Prisma Decimal to number
    const toNumber = (value) => {
      if (value === null || value === undefined) return null;
      // Handle Prisma Decimal type
      if (typeof value === 'object' && value.toString) {
        return parseFloat(value.toString());
      }
      return parseFloat(value);
    };
    
    // Handle both old (totalAmount) and new (subtotal, tax, total) formats
    const totalValue = toNumber(total);
    const subtotalValue = toNumber(subtotal);
    const taxValue = toNumber(tax);
    const totalAmountValue = toNumber(totalAmount);
    
    if (totalValue !== null && totalValue !== undefined) {
      this.subtotal = subtotalValue !== null && subtotalValue !== undefined ? subtotalValue : 0;
      this.tax = taxValue !== null && taxValue !== undefined ? taxValue : 0;
      this.total = totalValue;
      this.totalAmount = this.total; // For backward compatibility
    } else if (totalAmountValue !== null && totalAmountValue !== undefined) {
      this.totalAmount = totalAmountValue;
      this.subtotal = this.totalAmount;
      this.tax = 0;
      this.total = this.totalAmount;
    } else {
      this.subtotal = 0;
      this.tax = 0;
      this.total = 0;
      this.totalAmount = 0;
    }
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.user = user;
    this.payment = payment;

    // Convert orderItems to OrderItem entities
    this.items = Array.isArray(orderItems)
      ? orderItems.map(item => 
          item instanceof OrderItem 
            ? item 
            : new OrderItem(item)
        )
      : [];
  }

  /**
   * Calculate total amount from items using OrderCalculator
   * Total = sum of all item subtotals
   * @returns {number} Total amount
   */
  calculateTotal() {
    if (this.items.length === 0) {
      return 0;
    }

    const itemsForCalculation = this.items.map(item => ({
      price: item.price,
      quantity: item.quantity
    }));

    this.totalAmount = OrderCalculator.calculateTotal(itemsForCalculation);
    return this.totalAmount;
  }

  /**
   * Get total amount (calculate if not set)
   * @returns {number} Total amount
   */
  getTotalAmount() {
    if (this.total !== null && this.total !== undefined) {
      return this.total;
    }
    if (this.totalAmount === null || this.totalAmount === undefined) {
      return this.calculateTotal();
    }
    return this.totalAmount;
  }

  /**
   * Add an item to the order
   * @param {OrderItem|Object} item - Order item
   */
  addItem(item) {
    const orderItem = item instanceof OrderItem ? item : new OrderItem(item);
    this.items.push(orderItem);
    // Recalculate total
    this.calculateTotal();
  }

  /**
   * Check if order is pending
   * @returns {boolean} True if pending
   */
  isPending() {
    return this.status === OrderStatus.PENDING;
  }

  /**
   * Check if order is paid
   * @returns {boolean} True if paid
   */
  isPaid() {
    return this.status === OrderStatus.PAID;
  }

  /**
   * Check if order is canceled
   * @returns {boolean} True if canceled
   */
  isCanceled() {
    return this.status === OrderStatus.CANCELED;
  }

  /**
   * Check if order can be canceled
   * Only pending orders can be canceled
   * @returns {boolean} True if can be canceled
   */
  canBeCanceled() {
    return this.isPending();
  }

  /**
   * Check if order can be modified
   * Only pending orders can be modified
   * @returns {boolean} True if can be modified
   */
  canBeModified() {
    return this.isPending();
  }

  /**
   * Validate order
   * @returns {Object} Validation result {isValid: boolean, errors: string[]}
   */
  validate() {
    const errors = [];

    if (!this.userId) {
      errors.push('User ID is required');
    }

    if (this.items.length === 0) {
      errors.push('Order must have at least one item');
    }

    // Validate each item
    for (const item of this.items) {
      const itemValidation = item.validate();
      if (!itemValidation.isValid) {
        errors.push(...itemValidation.errors.map(err => `Item ${item.productId}: ${err}`));
      }
    }

    // Validate total amount matches calculated total
    const currentTotal = this.total !== null && this.total !== undefined ? this.total : this.totalAmount;
    if (currentTotal !== null && currentTotal !== undefined) {
      const calculatedTotal = this.calculateTotal();
      if (Math.abs(currentTotal - calculatedTotal) > 0.01) {
        errors.push(`Total amount mismatch. Expected: ${calculatedTotal}, Got: ${currentTotal}`);
      }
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
      userId: this.userId,
      subtotal: this.subtotal,
      tax: this.tax,
      total: this.getTotalAmount(),
      totalAmount: this.getTotalAmount(), // For backward compatibility
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      items: this.items.map(item => item.toObject()),
      user: this.user ? {
        id: this.user.id,
        name: this.user.name,
        email: this.user.email
      } : null,
      payment: this.payment ? {
        id: this.payment.id,
        status: this.payment.status,
        provider: this.payment.provider,
        transactionId: this.payment.transactionId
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

module.exports = Order;




const OrderStatus = require('../../constants/orderStatus');

/**
 * Order Entity
 * Represents an order with multiple items
 * Encapsulates order business logic and calculations
 */
class Order {
  constructor(data = {}) {
    // Handle both object destructuring and direct object passing
    const {
      id,
      userId,
      subtotal,
      tax,
      total,
      totalAmount, // For backward compatibility
      status = OrderStatus.PENDING,
      createdAt,
      updatedAt,
      orderItems = [],
      user = null,
      payment = null
    } = data;
    this.id = id;
    this.userId = userId;
    
    // Helper function to convert Prisma Decimal to number
    const toNumber = (value) => {
      if (value === null || value === undefined) return null;
      // Handle Prisma Decimal type
      if (typeof value === 'object' && value.toString) {
        return parseFloat(value.toString());
      }
      return parseFloat(value);
    };
    
    // Handle both old (totalAmount) and new (subtotal, tax, total) formats
    const totalValue = toNumber(total);
    const subtotalValue = toNumber(subtotal);
    const taxValue = toNumber(tax);
    const totalAmountValue = toNumber(totalAmount);
    
    if (totalValue !== null && totalValue !== undefined) {
      this.subtotal = subtotalValue !== null && subtotalValue !== undefined ? subtotalValue : 0;
      this.tax = taxValue !== null && taxValue !== undefined ? taxValue : 0;
      this.total = totalValue;
      this.totalAmount = this.total; // For backward compatibility
    } else if (totalAmountValue !== null && totalAmountValue !== undefined) {
      this.totalAmount = totalAmountValue;
      this.subtotal = this.totalAmount;
      this.tax = 0;
      this.total = this.totalAmount;
    } else {
      this.subtotal = 0;
      this.tax = 0;
      this.total = 0;
      this.totalAmount = 0;
    }
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.user = user;
    this.payment = payment;

    // Convert orderItems to OrderItem entities
    this.items = Array.isArray(orderItems)
      ? orderItems.map(item => 
          item instanceof OrderItem 
            ? item 
            : new OrderItem(item)
        )
      : [];
  }

  /**
   * Calculate total amount from items using OrderCalculator
   * Total = sum of all item subtotals
   * @returns {number} Total amount
   */
  calculateTotal() {
    if (this.items.length === 0) {
      return 0;
    }

    const itemsForCalculation = this.items.map(item => ({
      price: item.price,
      quantity: item.quantity
    }));

    this.totalAmount = OrderCalculator.calculateTotal(itemsForCalculation);
    return this.totalAmount;
  }

  /**
   * Get total amount (calculate if not set)
   * @returns {number} Total amount
   */
  getTotalAmount() {
    if (this.total !== null && this.total !== undefined) {
      return this.total;
    }
    if (this.totalAmount === null || this.totalAmount === undefined) {
      return this.calculateTotal();
    }
    return this.totalAmount;
  }

  /**
   * Add an item to the order
   * @param {OrderItem|Object} item - Order item
   */
  addItem(item) {
    const orderItem = item instanceof OrderItem ? item : new OrderItem(item);
    this.items.push(orderItem);
    // Recalculate total
    this.calculateTotal();
  }

  /**
   * Check if order is pending
   * @returns {boolean} True if pending
   */
  isPending() {
    return this.status === OrderStatus.PENDING;
  }

  /**
   * Check if order is paid
   * @returns {boolean} True if paid
   */
  isPaid() {
    return this.status === OrderStatus.PAID;
  }

  /**
   * Check if order is canceled
   * @returns {boolean} True if canceled
   */
  isCanceled() {
    return this.status === OrderStatus.CANCELED;
  }

  /**
   * Check if order can be canceled
   * Only pending orders can be canceled
   * @returns {boolean} True if can be canceled
   */
  canBeCanceled() {
    return this.isPending();
  }

  /**
   * Check if order can be modified
   * Only pending orders can be modified
   * @returns {boolean} True if can be modified
   */
  canBeModified() {
    return this.isPending();
  }

  /**
   * Validate order
   * @returns {Object} Validation result {isValid: boolean, errors: string[]}
   */
  validate() {
    const errors = [];

    if (!this.userId) {
      errors.push('User ID is required');
    }

    if (this.items.length === 0) {
      errors.push('Order must have at least one item');
    }

    // Validate each item
    for (const item of this.items) {
      const itemValidation = item.validate();
      if (!itemValidation.isValid) {
        errors.push(...itemValidation.errors.map(err => `Item ${item.productId}: ${err}`));
      }
    }

    // Validate total amount matches calculated total
    const currentTotal = this.total !== null && this.total !== undefined ? this.total : this.totalAmount;
    if (currentTotal !== null && currentTotal !== undefined) {
      const calculatedTotal = this.calculateTotal();
      if (Math.abs(currentTotal - calculatedTotal) > 0.01) {
        errors.push(`Total amount mismatch. Expected: ${calculatedTotal}, Got: ${currentTotal}`);
      }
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
      userId: this.userId,
      subtotal: this.subtotal,
      tax: this.tax,
      total: this.getTotalAmount(),
      totalAmount: this.getTotalAmount(), // For backward compatibility
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      items: this.items.map(item => item.toObject()),
      user: this.user ? {
        id: this.user.id,
        name: this.user.name,
        email: this.user.email
      } : null,
      payment: this.payment ? {
        id: this.payment.id,
        status: this.payment.status,
        provider: this.payment.provider,
        transactionId: this.payment.transactionId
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

module.exports = Order;



