const StripeStrategy = require('./StripeStrategy');
const BkashStrategy = require('./BkashStrategy');
const PaymentProvider = require('../../constants/paymentProvider');
const logger = require('../../utils/logger');

/**
 * PaymentFactory
 * Factory class for creating payment strategies
 * 
 * Implements Factory Pattern to create appropriate payment strategy
 * based on provider name. This encapsulates the strategy creation logic
 * and makes it easy to add new providers.
 * 
 * Factory Pattern Benefits:
 * - Centralized strategy creation
 * - Easy to add new providers
 * - Type-safe strategy selection
 */
class PaymentFactory {
  /**
   * Create payment strategy based on provider
   * 
   * @param {string} provider - Payment provider (STRIPE, BKASH)
   * @returns {IPaymentStrategy} Payment strategy instance
   * @throws {Error} If provider is not supported
   */
  static createStrategy(provider) {
    const normalizedProvider = provider.toUpperCase();

    switch (normalizedProvider) {
      case PaymentProvider.STRIPE:
        logger.info('Creating Stripe payment strategy');
        return new StripeStrategy();

      case PaymentProvider.BKASH:
        logger.info('Creating bKash payment strategy');
        return new BkashStrategy();

      default:
        throw new Error(`Unsupported payment provider: ${provider}`);
    }
  }

  /**
   * Check if provider is supported
   * 
   * @param {string} provider - Payment provider
   * @returns {boolean} True if supported
   */
  static isProviderSupported(provider) {
    const normalizedProvider = provider.toUpperCase();
    return normalizedProvider === PaymentProvider.STRIPE || 
           normalizedProvider === PaymentProvider.BKASH;
  }

  /**
   * Get list of supported providers
   * 
   * @returns {Array<string>} Array of supported provider names
   */
  static getSupportedProviders() {
    return [PaymentProvider.STRIPE, PaymentProvider.BKASH];
  }
}

module.exports = PaymentFactory;



const BkashStrategy = require('./BkashStrategy');
const PaymentProvider = require('../../constants/paymentProvider');
const logger = require('../../utils/logger');

/**
 * PaymentFactory
 * Factory class for creating payment strategies
 * 
 * Implements Factory Pattern to create appropriate payment strategy
 * based on provider name. This encapsulates the strategy creation logic
 * and makes it easy to add new providers.
 * 
 * Factory Pattern Benefits:
 * - Centralized strategy creation
 * - Easy to add new providers
 * - Type-safe strategy selection
 */
class PaymentFactory {
  /**
   * Create payment strategy based on provider
   * 
   * @param {string} provider - Payment provider (STRIPE, BKASH)
   * @returns {IPaymentStrategy} Payment strategy instance
   * @throws {Error} If provider is not supported
   */
  static createStrategy(provider) {
    const normalizedProvider = provider.toUpperCase();

    switch (normalizedProvider) {
      case PaymentProvider.STRIPE:
        logger.info('Creating Stripe payment strategy');
        return new StripeStrategy();

      case PaymentProvider.BKASH:
        logger.info('Creating bKash payment strategy');
        return new BkashStrategy();

      default:
        throw new Error(`Unsupported payment provider: ${provider}`);
    }
  }

  /**
   * Check if provider is supported
   * 
   * @param {string} provider - Payment provider
   * @returns {boolean} True if supported
   */
  static isProviderSupported(provider) {
    const normalizedProvider = provider.toUpperCase();
    return normalizedProvider === PaymentProvider.STRIPE || 
           normalizedProvider === PaymentProvider.BKASH;
  }

  /**
   * Get list of supported providers
   * 
   * @returns {Array<string>} Array of supported provider names
   */
  static getSupportedProviders() {
    return [PaymentProvider.STRIPE, PaymentProvider.BKASH];
  }
}

module.exports = PaymentFactory;




