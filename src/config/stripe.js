const logger = require('../utils/logger');

/**
 * Stripe Configuration
 * Supports both test and live modes
 */
class StripeConfig {
  constructor() {
    this.mode = process.env.STRIPE_MODE || 'test'; // 'test' or 'live'
    this.secretKey = this.mode === 'live' 
      ? process.env.STRIPE_LIVE_SECRET_KEY 
      : process.env.STRIPE_TEST_SECRET_KEY || process.env.STRIPE_SECRET_KEY;
    this.webhookSecret = this.mode === 'live'
      ? process.env.STRIPE_LIVE_WEBHOOK_SECRET
      : process.env.STRIPE_TEST_WEBHOOK_SECRET || process.env.STRIPE_WEBHOOK_SECRET;
    this.publishableKey = this.mode === 'live'
      ? process.env.STRIPE_LIVE_PUBLISHABLE_KEY
      : process.env.STRIPE_TEST_PUBLISHABLE_KEY;
  }

  /**
   * Get Stripe secret key based on mode
   * @returns {string} Secret key
   */
  getSecretKey() {
    if (!this.secretKey) {
      throw new Error(`Stripe ${this.mode} secret key not configured`);
    }
    return this.secretKey;
  }

  /**
   * Get webhook secret based on mode
   * @returns {string} Webhook secret
   */
  getWebhookSecret() {
    if (!this.webhookSecret) {
      logger.warn(`Stripe ${this.mode} webhook secret not configured`);
    }
    return this.webhookSecret;
  }

  /**
   * Get publishable key based on mode
   * @returns {string} Publishable key
   */
  getPublishableKey() {
    return this.publishableKey;
  }

  /**
   * Check if in live mode
   * @returns {boolean} True if live mode
   */
  isLiveMode() {
    return this.mode === 'live';
  }

  /**
   * Check if in test mode
   * @returns {boolean} True if test mode
   */
  isTestMode() {
    return this.mode === 'test';
  }

  /**
   * Get current mode
   * @returns {string} Current mode ('test' or 'live')
   */
  getMode() {
    return this.mode;
  }
}

// Export singleton instance
const stripeConfig = new StripeConfig();

module.exports = stripeConfig;




/**
 * Stripe Configuration
 * Supports both test and live modes
 */
class StripeConfig {
  constructor() {
    this.mode = process.env.STRIPE_MODE || 'test'; // 'test' or 'live'
    this.secretKey = this.mode === 'live' 
      ? process.env.STRIPE_LIVE_SECRET_KEY 
      : process.env.STRIPE_TEST_SECRET_KEY || process.env.STRIPE_SECRET_KEY;
    this.webhookSecret = this.mode === 'live'
      ? process.env.STRIPE_LIVE_WEBHOOK_SECRET
      : process.env.STRIPE_TEST_WEBHOOK_SECRET || process.env.STRIPE_WEBHOOK_SECRET;
    this.publishableKey = this.mode === 'live'
      ? process.env.STRIPE_LIVE_PUBLISHABLE_KEY
      : process.env.STRIPE_TEST_PUBLISHABLE_KEY;
  }

  /**
   * Get Stripe secret key based on mode
   * @returns {string} Secret key
   */
  getSecretKey() {
    if (!this.secretKey) {
      throw new Error(`Stripe ${this.mode} secret key not configured`);
    }
    return this.secretKey;
  }

  /**
   * Get webhook secret based on mode
   * @returns {string} Webhook secret
   */
  getWebhookSecret() {
    if (!this.webhookSecret) {
      logger.warn(`Stripe ${this.mode} webhook secret not configured`);
    }
    return this.webhookSecret;
  }

  /**
   * Get publishable key based on mode
   * @returns {string} Publishable key
   */
  getPublishableKey() {
    return this.publishableKey;
  }

  /**
   * Check if in live mode
   * @returns {boolean} True if live mode
   */
  isLiveMode() {
    return this.mode === 'live';
  }

  /**
   * Check if in test mode
   * @returns {boolean} True if test mode
   */
  isTestMode() {
    return this.mode === 'test';
  }

  /**
   * Get current mode
   * @returns {string} Current mode ('test' or 'live')
   */
  getMode() {
    return this.mode;
  }
}

// Export singleton instance
const stripeConfig = new StripeConfig();

module.exports = stripeConfig;




