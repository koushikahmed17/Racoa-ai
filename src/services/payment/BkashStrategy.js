const IPaymentStrategy = require('./IPaymentStrategy');
const axios = require('axios');
const bkashConfig = require('../../config/bkash');
const logger = require('../../utils/logger');

/**
 * BkashStrategy
 * Concrete strategy implementation for bKash payments
 * 
 * Supports both sandbox and live modes:
 * - Sandbox mode: Uses sandbox credentials and URL
 * - Live mode: Uses live credentials and URL
 * 
 * Implements bKash payment flow:
 * 1. Create Checkout Payment
 * 2. Execute Payment
 * 3. Query Payment Status
 */
class BkashStrategy extends IPaymentStrategy {
  constructor() {
    super();
    this.provider = 'BKASH';
    this.mode = bkashConfig.getMode();
    this.isLive = bkashConfig.isLiveMode();
    this.baseUrl = bkashConfig.getBaseUrl();
    this.appKey = bkashConfig.getAppKey();
    this.appSecret = bkashConfig.getAppSecret();
    this.username = bkashConfig.getUsername();
    this.password = bkashConfig.getPassword();
    this.callbackUrl = bkashConfig.getCallbackUrl();
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  /**
   * Get bKash access token
   * Tokens expire after 1 hour, so we cache and refresh as needed
   * 
   * @returns {Promise<string>} Access token
   */
  async getAccessToken() {
    // Return cached token if still valid
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/tokenized/checkout/token/grant`,
        {
          app_key: this.appKey,
          app_secret: this.appSecret
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            username: this.username,
            password: this.password
          }
        }
      );

      if (response.data && response.data.id_token) {
        this.accessToken = response.data.id_token;
        // Set expiry to 55 minutes (tokens last 1 hour, refresh early)
        this.tokenExpiry = Date.now() + 55 * 60 * 1000;
        logger.info('bKash access token obtained');
        return this.accessToken;
      }

      throw new Error('Failed to obtain bKash access token');
    } catch (error) {
      logger.error('bKash token grant failed:', error);
      throw new Error(`bKash authentication failed: ${error.message}`);
    }
  }

  /**
   * Initiate bKash payment by creating a checkout payment
   * 
   * @param {Object} order - Order entity
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<Object>} Checkout payment data
   */
  async initiatePayment(order, metadata = {}) {
    try {
      const token = await this.getAccessToken();
      const amount = parseFloat(order.getTotalAmount()).toFixed(2);

      const response = await axios.post(
        `${this.baseUrl}/tokenized/checkout/payment/create`,
        {
          mode: '0011', // Checkout mode
          payerReference: order.userId,
          callbackURL: this.callbackUrl,
          amount: amount,
          currency: 'BDT',
          intent: 'sale',
          merchantInvoiceNumber: order.id
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: token,
            'X-APP-Key': this.appKey
          }
        }
      );

      if (response.data && response.data.paymentID) {
        logger.info(`bKash payment created [${this.mode}]: ${response.data.paymentID} for order ${order.id}`);

        return {
          transactionId: response.data.paymentID,
          paymentUrl: response.data.bkashURL,
          status: 'PENDING',
          rawResponse: response.data
        };
      }

      throw new Error('Failed to create bKash payment');
    } catch (error) {
      logger.error(`bKash payment initiation failed for order ${order.id}:`, error);
      throw new Error(`bKash payment initiation failed: ${error.message}`);
    }
  }

  /**
   * Execute bKash payment
   * Called after user completes payment on bKash
   * 
   * @param {Object} data - Payment execution data (paymentID)
   * @returns {Promise<Object>} Executed payment data
   */
  async confirmPayment(data) {
    try {
      const token = await this.getAccessToken();
      const paymentID = data.paymentID || data.transactionId;

      if (!paymentID) {
        throw new Error('Payment ID is required');
      }

      const response = await axios.post(
        `${this.baseUrl}/tokenized/checkout/payment/execute/${paymentID}`,
        {},
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: token,
            'X-APP-Key': this.appKey
          }
        }
      );

      if (response.data && response.data.statusCode === '0000') {
        logger.info(`bKash payment executed: ${paymentID}`);

        return {
          transactionId: paymentID,
          status: 'SUCCESS',
          rawResponse: response.data
        };
      }

      // Payment failed or pending
      const status = response.data.statusCode === '0000' ? 'SUCCESS' : 'FAILED';

      return {
        transactionId: paymentID,
        status: status,
        rawResponse: response.data
      };
    } catch (error) {
      logger.error('bKash payment execution failed:', error);
      throw new Error(`bKash payment execution failed: ${error.message}`);
    }
  }

  /**
   * Query bKash payment status
   * 
   * @param {string} transactionId - Payment ID
   * @returns {Promise<Object>} Payment status
   */
  async verifyPayment(transactionId) {
    try {
      const token = await this.getAccessToken();

      const response = await axios.get(
        `${this.baseUrl}/tokenized/checkout/payment/query/${transactionId}`,
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: token,
            'X-APP-Key': this.appKey
          }
        }
      );

      if (response.data) {
        const status = response.data.statusCode === '0000' 
          ? 'SUCCESS' 
          : response.data.statusCode === '4001' || response.data.statusCode === '4002'
          ? 'FAILED'
          : 'PENDING';

        logger.info(`bKash payment verified: ${transactionId} - ${status}`);

        return {
          transactionId: transactionId,
          status: status,
          rawResponse: response.data
        };
      }

      throw new Error('Failed to query bKash payment');
    } catch (error) {
      logger.error(`bKash payment verification failed for ${transactionId}:`, error);
      throw new Error(`bKash payment verification failed: ${error.message}`);
    }
  }
}

module.exports = BkashStrategy;


const bkashConfig = require('../../config/bkash');
const logger = require('../../utils/logger');

/**
 * BkashStrategy
 * Concrete strategy implementation for bKash payments
 * 
 * Supports both sandbox and live modes:
 * - Sandbox mode: Uses sandbox credentials and URL
 * - Live mode: Uses live credentials and URL
 * 
 * Implements bKash payment flow:
 * 1. Create Checkout Payment
 * 2. Execute Payment
 * 3. Query Payment Status
 */
class BkashStrategy extends IPaymentStrategy {
  constructor() {
    super();
    this.provider = 'BKASH';
    this.mode = bkashConfig.getMode();
    this.isLive = bkashConfig.isLiveMode();
    this.baseUrl = bkashConfig.getBaseUrl();
    this.appKey = bkashConfig.getAppKey();
    this.appSecret = bkashConfig.getAppSecret();
    this.username = bkashConfig.getUsername();
    this.password = bkashConfig.getPassword();
    this.callbackUrl = bkashConfig.getCallbackUrl();
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  /**
   * Get bKash access token
   * Tokens expire after 1 hour, so we cache and refresh as needed
   * 
   * @returns {Promise<string>} Access token
   */
  async getAccessToken() {
    // Return cached token if still valid
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/tokenized/checkout/token/grant`,
        {
          app_key: this.appKey,
          app_secret: this.appSecret
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            username: this.username,
            password: this.password
          }
        }
      );

      if (response.data && response.data.id_token) {
        this.accessToken = response.data.id_token;
        // Set expiry to 55 minutes (tokens last 1 hour, refresh early)
        this.tokenExpiry = Date.now() + 55 * 60 * 1000;
        logger.info('bKash access token obtained');
        return this.accessToken;
      }

      throw new Error('Failed to obtain bKash access token');
    } catch (error) {
      logger.error('bKash token grant failed:', error);
      throw new Error(`bKash authentication failed: ${error.message}`);
    }
  }

  /**
   * Initiate bKash payment by creating a checkout payment
   * 
   * @param {Object} order - Order entity
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<Object>} Checkout payment data
   */
  async initiatePayment(order, metadata = {}) {
    try {
      const token = await this.getAccessToken();
      const amount = parseFloat(order.getTotalAmount()).toFixed(2);

      const response = await axios.post(
        `${this.baseUrl}/tokenized/checkout/payment/create`,
        {
          mode: '0011', // Checkout mode
          payerReference: order.userId,
          callbackURL: this.callbackUrl,
          amount: amount,
          currency: 'BDT',
          intent: 'sale',
          merchantInvoiceNumber: order.id
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: token,
            'X-APP-Key': this.appKey
          }
        }
      );

      if (response.data && response.data.paymentID) {
        logger.info(`bKash payment created [${this.mode}]: ${response.data.paymentID} for order ${order.id}`);

        return {
          transactionId: response.data.paymentID,
          paymentUrl: response.data.bkashURL,
          status: 'PENDING',
          rawResponse: response.data
        };
      }

      throw new Error('Failed to create bKash payment');
    } catch (error) {
      logger.error(`bKash payment initiation failed for order ${order.id}:`, error);
      throw new Error(`bKash payment initiation failed: ${error.message}`);
    }
  }

  /**
   * Execute bKash payment
   * Called after user completes payment on bKash
   * 
   * @param {Object} data - Payment execution data (paymentID)
   * @returns {Promise<Object>} Executed payment data
   */
  async confirmPayment(data) {
    try {
      const token = await this.getAccessToken();
      const paymentID = data.paymentID || data.transactionId;

      if (!paymentID) {
        throw new Error('Payment ID is required');
      }

      const response = await axios.post(
        `${this.baseUrl}/tokenized/checkout/payment/execute/${paymentID}`,
        {},
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: token,
            'X-APP-Key': this.appKey
          }
        }
      );

      if (response.data && response.data.statusCode === '0000') {
        logger.info(`bKash payment executed: ${paymentID}`);

        return {
          transactionId: paymentID,
          status: 'SUCCESS',
          rawResponse: response.data
        };
      }

      // Payment failed or pending
      const status = response.data.statusCode === '0000' ? 'SUCCESS' : 'FAILED';

      return {
        transactionId: paymentID,
        status: status,
        rawResponse: response.data
      };
    } catch (error) {
      logger.error('bKash payment execution failed:', error);
      throw new Error(`bKash payment execution failed: ${error.message}`);
    }
  }

  /**
   * Query bKash payment status
   * 
   * @param {string} transactionId - Payment ID
   * @returns {Promise<Object>} Payment status
   */
  async verifyPayment(transactionId) {
    try {
      const token = await this.getAccessToken();

      const response = await axios.get(
        `${this.baseUrl}/tokenized/checkout/payment/query/${transactionId}`,
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: token,
            'X-APP-Key': this.appKey
          }
        }
      );

      if (response.data) {
        const status = response.data.statusCode === '0000' 
          ? 'SUCCESS' 
          : response.data.statusCode === '4001' || response.data.statusCode === '4002'
          ? 'FAILED'
          : 'PENDING';

        logger.info(`bKash payment verified: ${transactionId} - ${status}`);

        return {
          transactionId: transactionId,
          status: status,
          rawResponse: response.data
        };
      }

      throw new Error('Failed to query bKash payment');
    } catch (error) {
      logger.error(`bKash payment verification failed for ${transactionId}:`, error);
      throw new Error(`bKash payment verification failed: ${error.message}`);
    }
  }
}

module.exports = BkashStrategy;

