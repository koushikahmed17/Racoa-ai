/**
 * IPaymentStrategy
 * Strategy Pattern Interface for Payment Providers
 * 
 * This interface defines the contract that all payment strategies must implement.
 * It ensures that different payment providers can be swapped without changing
 * the core payment processing logic.
 * 
 * Strategy Pattern Benefits:
 * - Pluggable payment providers
 * - Easy to add new providers
 * - Core logic remains unchanged
 * - Testable in isolation
 */
class IPaymentStrategy {
  /**
   * Initiate a payment with the provider
   * Creates a payment intent/checkout session and returns provider-specific data
   * 
   * @param {Object} order - Order entity with totalAmount and items
   * @param {Object} metadata - Additional metadata (customer info, etc.)
   * @returns {Promise<Object>} Provider-specific payment data
   * @throws {Error} If payment initiation fails
   */
  async initiatePayment(order, metadata = {}) {
    throw new Error('initiatePayment must be implemented by concrete strategy');
  }

  /**
   * Confirm/Execute a payment
   * Called after user completes payment on provider's side
   * 
   * @param {Object} data - Provider-specific confirmation data
   * @returns {Promise<Object>} Payment confirmation result
   * @throws {Error} If payment confirmation fails
   */
  async confirmPayment(data) {
    throw new Error('confirmPayment must be implemented by concrete strategy');
  }

  /**
   * Verify payment status with provider
   * Queries provider to get current payment status
   * 
   * @param {string} transactionId - Provider transaction ID
   * @returns {Promise<Object>} Payment status and details
   * @throws {Error} If verification fails
   */
  async verifyPayment(transactionId) {
    throw new Error('verifyPayment must be implemented by concrete strategy');
  }
}

module.exports = IPaymentStrategy;



 * IPaymentStrategy
 * Strategy Pattern Interface for Payment Providers
 * 
 * This interface defines the contract that all payment strategies must implement.
 * It ensures that different payment providers can be swapped without changing
 * the core payment processing logic.
 * 
 * Strategy Pattern Benefits:
 * - Pluggable payment providers
 * - Easy to add new providers
 * - Core logic remains unchanged
 * - Testable in isolation
 */
class IPaymentStrategy {
  /**
   * Initiate a payment with the provider
   * Creates a payment intent/checkout session and returns provider-specific data
   * 
   * @param {Object} order - Order entity with totalAmount and items
   * @param {Object} metadata - Additional metadata (customer info, etc.)
   * @returns {Promise<Object>} Provider-specific payment data
   * @throws {Error} If payment initiation fails
   */
  async initiatePayment(order, metadata = {}) {
    throw new Error('initiatePayment must be implemented by concrete strategy');
  }

  /**
   * Confirm/Execute a payment
   * Called after user completes payment on provider's side
   * 
   * @param {Object} data - Provider-specific confirmation data
   * @returns {Promise<Object>} Payment confirmation result
   * @throws {Error} If payment confirmation fails
   */
  async confirmPayment(data) {
    throw new Error('confirmPayment must be implemented by concrete strategy');
  }

  /**
   * Verify payment status with provider
   * Queries provider to get current payment status
   * 
   * @param {string} transactionId - Provider transaction ID
   * @returns {Promise<Object>} Payment status and details
   * @throws {Error} If verification fails
   */
  async verifyPayment(transactionId) {
    throw new Error('verifyPayment must be implemented by concrete strategy');
  }
}

module.exports = IPaymentStrategy;




