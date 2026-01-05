const logger = require('../utils/logger');

/**
 * bKash Configuration
 * Supports both sandbox and live modes
 */
class BkashConfig {
  constructor() {
    this.mode = process.env.BKASH_MODE || 'sandbox'; // 'sandbox' or 'live'
    
    // Base URLs
    this.sandboxUrl = 'https://tokenized.sandbox.bka.sh/v1.2.0-beta';
    this.liveUrl = 'https://tokenized.pay.bka.sh/v1.2.0-beta';
    
    // Get base URL based on mode
    this.baseUrl = this.mode === 'live'
      ? (process.env.BKASH_LIVE_BASE_URL || this.liveUrl)
      : (process.env.BKASH_SANDBOX_BASE_URL || this.sandboxUrl);
    
    // Credentials - use mode-specific or fallback to generic
    this.appKey = this.mode === 'live'
      ? (process.env.BKASH_LIVE_APP_KEY || process.env.BKASH_APP_KEY)
      : (process.env.BKASH_SANDBOX_APP_KEY || process.env.BKASH_APP_KEY);
    
    this.appSecret = this.mode === 'live'
      ? (process.env.BKASH_LIVE_APP_SECRET || process.env.BKASH_APP_SECRET)
      : (process.env.BKASH_SANDBOX_APP_SECRET || process.env.BKASH_APP_SECRET);
    
    this.username = this.mode === 'live'
      ? (process.env.BKASH_LIVE_USERNAME || process.env.BKASH_USERNAME)
      : (process.env.BKASH_SANDBOX_USERNAME || process.env.BKASH_USERNAME);
    
    this.password = this.mode === 'live'
      ? (process.env.BKASH_LIVE_PASSWORD || process.env.BKASH_PASSWORD)
      : (process.env.BKASH_SANDBOX_PASSWORD || process.env.BKASH_PASSWORD);
    
    // Callback URL
    this.callbackUrl = process.env.BKASH_CALLBACK_URL || 
      `${process.env.BASE_URL || 'http://localhost:3000'}/api/webhooks/bkash`;
  }

  /**
   * Get base URL
   * @returns {string} Base URL
   */
  getBaseUrl() {
    return this.baseUrl;
  }

  /**
   * Get app key
   * @returns {string} App key
   */
  getAppKey() {
    if (!this.appKey) {
      throw new Error(`bKash ${this.mode} app key not configured`);
    }
    return this.appKey;
  }

  /**
   * Get app secret
   * @returns {string} App secret
   */
  getAppSecret() {
    if (!this.appSecret) {
      throw new Error(`bKash ${this.mode} app secret not configured`);
    }
    return this.appSecret;
  }

  /**
   * Get username
   * @returns {string} Username
   */
  getUsername() {
    if (!this.username) {
      throw new Error(`bKash ${this.mode} username not configured`);
    }
    return this.username;
  }

  /**
   * Get password
   * @returns {string} Password
   */
  getPassword() {
    if (!this.password) {
      throw new Error(`bKash ${this.mode} password not configured`);
    }
    return this.password;
  }

  /**
   * Get callback URL
   * @returns {string} Callback URL
   */
  getCallbackUrl() {
    return this.callbackUrl;
  }

  /**
   * Check if in live mode
   * @returns {boolean} True if live mode
   */
  isLiveMode() {
    return this.mode === 'live';
  }

  /**
   * Check if in sandbox mode
   * @returns {boolean} True if sandbox mode
   */
  isSandboxMode() {
    return this.mode === 'sandbox';
  }

  /**
   * Get current mode
   * @returns {string} Current mode ('sandbox' or 'live')
   */
  getMode() {
    return this.mode;
  }
}

// Export singleton instance
const bkashConfig = new BkashConfig();

module.exports = bkashConfig;




/**
 * bKash Configuration
 * Supports both sandbox and live modes
 */
class BkashConfig {
  constructor() {
    this.mode = process.env.BKASH_MODE || 'sandbox'; // 'sandbox' or 'live'
    
    // Base URLs
    this.sandboxUrl = 'https://tokenized.sandbox.bka.sh/v1.2.0-beta';
    this.liveUrl = 'https://tokenized.pay.bka.sh/v1.2.0-beta';
    
    // Get base URL based on mode
    this.baseUrl = this.mode === 'live'
      ? (process.env.BKASH_LIVE_BASE_URL || this.liveUrl)
      : (process.env.BKASH_SANDBOX_BASE_URL || this.sandboxUrl);
    
    // Credentials - use mode-specific or fallback to generic
    this.appKey = this.mode === 'live'
      ? (process.env.BKASH_LIVE_APP_KEY || process.env.BKASH_APP_KEY)
      : (process.env.BKASH_SANDBOX_APP_KEY || process.env.BKASH_APP_KEY);
    
    this.appSecret = this.mode === 'live'
      ? (process.env.BKASH_LIVE_APP_SECRET || process.env.BKASH_APP_SECRET)
      : (process.env.BKASH_SANDBOX_APP_SECRET || process.env.BKASH_APP_SECRET);
    
    this.username = this.mode === 'live'
      ? (process.env.BKASH_LIVE_USERNAME || process.env.BKASH_USERNAME)
      : (process.env.BKASH_SANDBOX_USERNAME || process.env.BKASH_USERNAME);
    
    this.password = this.mode === 'live'
      ? (process.env.BKASH_LIVE_PASSWORD || process.env.BKASH_PASSWORD)
      : (process.env.BKASH_SANDBOX_PASSWORD || process.env.BKASH_PASSWORD);
    
    // Callback URL
    this.callbackUrl = process.env.BKASH_CALLBACK_URL || 
      `${process.env.BASE_URL || 'http://localhost:3000'}/api/webhooks/bkash`;
  }

  /**
   * Get base URL
   * @returns {string} Base URL
   */
  getBaseUrl() {
    return this.baseUrl;
  }

  /**
   * Get app key
   * @returns {string} App key
   */
  getAppKey() {
    if (!this.appKey) {
      throw new Error(`bKash ${this.mode} app key not configured`);
    }
    return this.appKey;
  }

  /**
   * Get app secret
   * @returns {string} App secret
   */
  getAppSecret() {
    if (!this.appSecret) {
      throw new Error(`bKash ${this.mode} app secret not configured`);
    }
    return this.appSecret;
  }

  /**
   * Get username
   * @returns {string} Username
   */
  getUsername() {
    if (!this.username) {
      throw new Error(`bKash ${this.mode} username not configured`);
    }
    return this.username;
  }

  /**
   * Get password
   * @returns {string} Password
   */
  getPassword() {
    if (!this.password) {
      throw new Error(`bKash ${this.mode} password not configured`);
    }
    return this.password;
  }

  /**
   * Get callback URL
   * @returns {string} Callback URL
   */
  getCallbackUrl() {
    return this.callbackUrl;
  }

  /**
   * Check if in live mode
   * @returns {boolean} True if live mode
   */
  isLiveMode() {
    return this.mode === 'live';
  }

  /**
   * Check if in sandbox mode
   * @returns {boolean} True if sandbox mode
   */
  isSandboxMode() {
    return this.mode === 'sandbox';
  }

  /**
   * Get current mode
   * @returns {string} Current mode ('sandbox' or 'live')
   */
  getMode() {
    return this.mode;
  }
}

// Export singleton instance
const bkashConfig = new BkashConfig();

module.exports = bkashConfig;




