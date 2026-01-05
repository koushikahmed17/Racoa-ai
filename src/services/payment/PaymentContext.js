const IPaymentStrategy = require('./IPaymentStrategy');
const logger = require('../../utils/logger');

/**
 * PaymentContext
 * Context class for Strategy Pattern
 * 
 * This class maintains a reference to a payment strategy and delegates
 * payment operations to the selected strategy. The context is provider-agnostic
 * and doesn't need to know which specific strategy is being used.
 * 
 * Strategy Pattern Implementation:
 * - Context: This class (PaymentContext)
 * - Strategy: IPaymentStrategy interface
 * - Concrete Strategies: StripeStrategy, BkashStrategy
 * 
 * Benefits:
 * - Core payment logic doesn't change when adding new providers
 * - Easy to switch strategies at runtime
 * - Testable with mock strategies
 */
class PaymentContext {
  /**
   * @param {IPaymentStrategy} strategy - Payment strategy to use
   */
  constructor(strategy) {
    if (!(strategy instanceof IPaymentStrategy)) {
      throw new Error('Strategy must implement IPaymentStrategy interface');
    }
    this.strategy = strategy;
  }

  /**
   * Set the payment strategy
   * Allows changing strategy at runtime
   * 
   * @param {IPaymentStrategy} strategy - New payment strategy
   */
  setStrategy(strategy) {
    if (!(strategy instanceof IPaymentStrategy)) {
      throw new Error('Strategy must implement IPaymentStrategy interface');
    }
    this.strategy = strategy;
    logger.info(`Payment strategy changed to: ${strategy.constructor.name}`);
  }

  /**
   * Get current strategy
   * @returns {IPaymentStrategy} Current strategy
   */
  getStrategy() {
    return this.strategy;
  }

  /**
   * Initiate payment using the current strategy
   * Delegates to strategy's initiatePayment method
   * 
   * @param {Object} order - Order entity
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<Object>} Payment initiation result
   */
  async initiatePayment(order, metadata = {}) {
    logger.info(`Initiating payment with ${this.strategy.constructor.name}`);
    
    // Verify order has required method before passing to strategy
    if (order && typeof order.getTotalAmount !== 'function') {
      logger.error('Order passed to PaymentContext does not have getTotalAmount method', {
        orderType: typeof order,
        orderConstructor: order.constructor?.name,
        hasGetTotalAmount: 'getTotalAmount' in order,
        orderKeys: Object.keys(order || {})
      });
      
      // Try to fix it
      const Order = require('../../core/entities/Order');
      if (!(order instanceof Order)) {
        logger.warn('Order is not an Order instance in PaymentContext, attempting conversion...');
        try {
          if (!order.orderItems && order.order_items) {
            order.orderItems = order.order_items;
          }
          order = new Order(order);
        } catch (error) {
          logger.error('Failed to convert order in PaymentContext:', error);
          throw new Error(`Invalid order object: ${error.message}`);
        }
      }
    }
    
    return await this.strategy.initiatePayment(order, metadata);
  }

  /**
   * Confirm payment using the current strategy
   * Delegates to strategy's confirmPayment method
   * 
   * @param {Object} data - Payment confirmation data
   * @returns {Promise<Object>} Payment confirmation result
   */
  async confirmPayment(data) {
    logger.info(`Confirming payment with ${this.strategy.constructor.name}`);
    return await this.strategy.confirmPayment(data);
  }

  /**
   * Verify payment using the current strategy
   * Delegates to strategy's verifyPayment method
   * 
   * @param {string} transactionId - Transaction ID
   * @returns {Promise<Object>} Payment verification result
   */
  async verifyPayment(transactionId) {
    logger.info(`Verifying payment with ${this.strategy.constructor.name} for transaction: ${transactionId}`);
    return await this.strategy.verifyPayment(transactionId);
  }
}

module.exports = PaymentContext;





/**
 * PaymentContext
 * Context class for Strategy Pattern
 * 
 * This class maintains a reference to a payment strategy and delegates
 * payment operations to the selected strategy. The context is provider-agnostic
 * and doesn't need to know which specific strategy is being used.
 * 
 * Strategy Pattern Implementation:
 * - Context: This class (PaymentContext)
 * - Strategy: IPaymentStrategy interface
 * - Concrete Strategies: StripeStrategy, BkashStrategy
 * 
 * Benefits:
 * - Core payment logic doesn't change when adding new providers
 * - Easy to switch strategies at runtime
 * - Testable with mock strategies
 */
class PaymentContext {
  /**
   * @param {IPaymentStrategy} strategy - Payment strategy to use
   */
  constructor(strategy) {
    if (!(strategy instanceof IPaymentStrategy)) {
      throw new Error('Strategy must implement IPaymentStrategy interface');
    }
    this.strategy = strategy;
  }

  /**
   * Set the payment strategy
   * Allows changing strategy at runtime
   * 
   * @param {IPaymentStrategy} strategy - New payment strategy
   */
  setStrategy(strategy) {
    if (!(strategy instanceof IPaymentStrategy)) {
      throw new Error('Strategy must implement IPaymentStrategy interface');
    }
    this.strategy = strategy;
    logger.info(`Payment strategy changed to: ${strategy.constructor.name}`);
  }

  /**
   * Get current strategy
   * @returns {IPaymentStrategy} Current strategy
   */
  getStrategy() {
    return this.strategy;
  }

  /**
   * Initiate payment using the current strategy
   * Delegates to strategy's initiatePayment method
   * 
   * @param {Object} order - Order entity
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<Object>} Payment initiation result
   */
  async initiatePayment(order, metadata = {}) {
    logger.info(`Initiating payment with ${this.strategy.constructor.name}`);
    
    // Verify order has required method before passing to strategy
    if (order && typeof order.getTotalAmount !== 'function') {
      logger.error('Order passed to PaymentContext does not have getTotalAmount method', {
        orderType: typeof order,
        orderConstructor: order.constructor?.name,
        hasGetTotalAmount: 'getTotalAmount' in order,
        orderKeys: Object.keys(order || {})
      });
      
      // Try to fix it
      const Order = require('../../core/entities/Order');
      if (!(order instanceof Order)) {
        logger.warn('Order is not an Order instance in PaymentContext, attempting conversion...');
        try {
          if (!order.orderItems && order.order_items) {
            order.orderItems = order.order_items;
          }
          order = new Order(order);
        } catch (error) {
          logger.error('Failed to convert order in PaymentContext:', error);
          throw new Error(`Invalid order object: ${error.message}`);
        }
      }
    }
    
    return await this.strategy.initiatePayment(order, metadata);
  }

  /**
   * Confirm payment using the current strategy
   * Delegates to strategy's confirmPayment method
   * 
   * @param {Object} data - Payment confirmation data
   * @returns {Promise<Object>} Payment confirmation result
   */
  async confirmPayment(data) {
    logger.info(`Confirming payment with ${this.strategy.constructor.name}`);
    return await this.strategy.confirmPayment(data);
  }

  /**
   * Verify payment using the current strategy
   * Delegates to strategy's verifyPayment method
   * 
   * @param {string} transactionId - Transaction ID
   * @returns {Promise<Object>} Payment verification result
   */
  async verifyPayment(transactionId) {
    logger.info(`Verifying payment with ${this.strategy.constructor.name} for transaction: ${transactionId}`);
    return await this.strategy.verifyPayment(transactionId);
  }
}

module.exports = PaymentContext;



