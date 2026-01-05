const IPaymentStrategy = require('./IPaymentStrategy');
const stripeConfig = require('../../config/stripe');
const logger = require('../../utils/logger');

// Initialize Stripe with secret key from config
const stripe = require('stripe')(stripeConfig.getSecretKey());

/**
 * StripeStrategy
 * Concrete strategy implementation for Stripe payments
 * 
 * Supports both test and live modes:
 * - Test mode: Uses STRIPE_TEST_SECRET_KEY
 * - Live mode: Uses STRIPE_LIVE_SECRET_KEY
 * 
 * Implements Stripe payment flow:
 * 1. Create Payment Intent
 * 2. Confirm payment (via webhook or client)
 * 3. Verify payment status
 */
class StripeStrategy extends IPaymentStrategy {
  constructor() {
    super();
    this.provider = 'STRIPE';
    this.mode = stripeConfig.getMode();
    this.isLive = stripeConfig.isLiveMode();
  }

  /**
   * Initiate Stripe payment by creating a Payment Intent
   * 
   * @param {Object} order - Order entity
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<Object>} Payment Intent data
   */
  async initiatePayment(order, metadata = {}) {
    try {
      // CRITICAL FIX: Ensure getTotalAmount method exists before using it
      // Add it directly to the order object if missing (defensive programming)
      if (typeof order.getTotalAmount !== 'function') {
        logger.warn('Order.getTotalAmount is missing, adding fallback method...', {
          orderId: order?.id,
          hasTotal: order?.total !== undefined,
          hasTotalAmount: order?.totalAmount !== undefined,
          orderKeys: Object.keys(order || {})
        });
        
        // Add getTotalAmount method directly to the order object
        order.getTotalAmount = function() {
          if (this.total !== null && this.total !== undefined) {
            return parseFloat(this.total);
          }
          if (this.totalAmount !== null && this.totalAmount !== undefined) {
            return parseFloat(this.totalAmount);
          }
          // Calculate from items if available
          if (this.items && Array.isArray(this.items) && this.items.length > 0) {
            const OrderCalculator = require('../../algorithms/calculation/OrderCalculator');
            return OrderCalculator.calculateTotal(
              this.items.map(item => ({
                price: parseFloat(item.price || 0),
                quantity: parseInt(item.quantity || 0)
              }))
            );
          }
          return 0;
        };
        
        logger.info('Added getTotalAmount fallback method to order object');
      }
      
      // Verify the method is now available
      if (typeof order.getTotalAmount !== 'function') {
        throw new Error('Failed to add getTotalAmount method to order object');
      }
      
      const amount = Math.round(parseFloat(order.getTotalAmount()) * 100); // Convert to cents
      
      // Get base URL for success/cancel redirects
      const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
      const successUrl = `${baseUrl}/api/payments/success?session_id={CHECKOUT_SESSION_ID}&order_id=${order.id}`;
      const cancelUrl = `${baseUrl}/api/payments/cancel?order_id=${order.id}`;

      // Create Stripe Checkout Session for hosted payment page
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `Order #${order.id.substring(0, 8)}`,
                description: `Order payment for ${order.id}`
              },
              unit_amount: amount
            },
            quantity: 1
          }
        ],
        mode: 'payment',
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          orderId: order.id,
          userId: order.userId,
          ...metadata
        },
        client_reference_id: order.id
      });

      logger.info(`Stripe Checkout Session created [${this.mode}]: ${session.id} for order ${order.id}`);

      return {
        transactionId: session.id,
        paymentUrl: session.url, // This is the URL the user can visit to complete payment
        clientSecret: session.client_secret, // For backward compatibility
        status: session.payment_status || 'pending',
        rawResponse: session
      };
    } catch (error) {
      logger.error(`Stripe payment initiation failed for order ${order.id}:`, error);
      throw new Error(`Stripe payment initiation failed: ${error.message}`);
    }
  }

  /**
   * Confirm Stripe payment
   * This is typically called via webhook, but can also be called directly
   * 
   * @param {Object} data - Payment Intent data or webhook event
   * @returns {Promise<Object>} Confirmed payment data
   */
  async confirmPayment(data) {
    try {
      let paymentIntent;

      // If data is a webhook event, extract payment intent
      if (data.type && data.data && data.data.object) {
        paymentIntent = data.data.object;
      } else if (data.id) {
        // If data is payment intent ID, retrieve it
        paymentIntent = await stripe.paymentIntents.retrieve(data.id);
      } else {
        // Assume data is payment intent object
        paymentIntent = data;
      }

      logger.info(`Stripe payment confirmed: ${paymentIntent.id}`);

      return {
        transactionId: paymentIntent.id,
        status: paymentIntent.status === 'succeeded' ? 'SUCCESS' : 'PENDING',
        rawResponse: paymentIntent
      };
    } catch (error) {
      logger.error('Stripe payment confirmation failed:', error);
      throw new Error(`Stripe payment confirmation failed: ${error.message}`);
    }
  }

  /**
   * Verify Stripe payment status
   * Supports both Payment Intent and Checkout Session
   * 
   * @param {string} transactionId - Payment Intent ID or Checkout Session ID
   * @returns {Promise<Object>} Payment status
   */
  async verifyPayment(transactionId) {
    try {
      // Try to retrieve as Checkout Session first (starts with cs_)
      if (transactionId.startsWith('cs_')) {
        const session = await stripe.checkout.sessions.retrieve(transactionId);
        
        const status = session.payment_status === 'paid' 
          ? 'SUCCESS' 
          : session.payment_status === 'unpaid' || session.payment_status === 'no_payment_required'
          ? 'PENDING'
          : 'FAILED';

        logger.info(`Stripe Checkout Session verified: ${transactionId} - ${status}`);

        return {
          transactionId: session.id,
          status: status,
          rawResponse: session
        };
      }
      
      // Otherwise, try as Payment Intent
      const paymentIntent = await stripe.paymentIntents.retrieve(transactionId);

      const status = paymentIntent.status === 'succeeded' 
        ? 'SUCCESS' 
        : paymentIntent.status === 'canceled' || paymentIntent.status === 'payment_failed'
        ? 'FAILED'
        : 'PENDING';

      logger.info(`Stripe payment verified: ${transactionId} - ${status}`);

      return {
        transactionId: paymentIntent.id,
        status: status,
        rawResponse: paymentIntent
      };
    } catch (error) {
      logger.error(`Stripe payment verification failed for ${transactionId}:`, error);
      throw new Error(`Stripe payment verification failed: ${error.message}`);
    }
  }
}

module.exports = StripeStrategy;


const logger = require('../../utils/logger');

// Initialize Stripe with secret key from config
const stripe = require('stripe')(stripeConfig.getSecretKey());

/**
 * StripeStrategy
 * Concrete strategy implementation for Stripe payments
 * 
 * Supports both test and live modes:
 * - Test mode: Uses STRIPE_TEST_SECRET_KEY
 * - Live mode: Uses STRIPE_LIVE_SECRET_KEY
 * 
 * Implements Stripe payment flow:
 * 1. Create Payment Intent
 * 2. Confirm payment (via webhook or client)
 * 3. Verify payment status
 */
class StripeStrategy extends IPaymentStrategy {
  constructor() {
    super();
    this.provider = 'STRIPE';
    this.mode = stripeConfig.getMode();
    this.isLive = stripeConfig.isLiveMode();
  }

  /**
   * Initiate Stripe payment by creating a Payment Intent
   * 
   * @param {Object} order - Order entity
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<Object>} Payment Intent data
   */
  async initiatePayment(order, metadata = {}) {
    try {
      // CRITICAL FIX: Ensure getTotalAmount method exists before using it
      // Add it directly to the order object if missing (defensive programming)
      if (typeof order.getTotalAmount !== 'function') {
        logger.warn('Order.getTotalAmount is missing, adding fallback method...', {
          orderId: order?.id,
          hasTotal: order?.total !== undefined,
          hasTotalAmount: order?.totalAmount !== undefined,
          orderKeys: Object.keys(order || {})
        });
        
        // Add getTotalAmount method directly to the order object
        order.getTotalAmount = function() {
          if (this.total !== null && this.total !== undefined) {
            return parseFloat(this.total);
          }
          if (this.totalAmount !== null && this.totalAmount !== undefined) {
            return parseFloat(this.totalAmount);
          }
          // Calculate from items if available
          if (this.items && Array.isArray(this.items) && this.items.length > 0) {
            const OrderCalculator = require('../../algorithms/calculation/OrderCalculator');
            return OrderCalculator.calculateTotal(
              this.items.map(item => ({
                price: parseFloat(item.price || 0),
                quantity: parseInt(item.quantity || 0)
              }))
            );
          }
          return 0;
        };
        
        logger.info('Added getTotalAmount fallback method to order object');
      }
      
      // Verify the method is now available
      if (typeof order.getTotalAmount !== 'function') {
        throw new Error('Failed to add getTotalAmount method to order object');
      }
      
      const amount = Math.round(parseFloat(order.getTotalAmount()) * 100); // Convert to cents
      
      // Get base URL for success/cancel redirects
      const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
      const successUrl = `${baseUrl}/api/payments/success?session_id={CHECKOUT_SESSION_ID}&order_id=${order.id}`;
      const cancelUrl = `${baseUrl}/api/payments/cancel?order_id=${order.id}`;

      // Create Stripe Checkout Session for hosted payment page
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `Order #${order.id.substring(0, 8)}`,
                description: `Order payment for ${order.id}`
              },
              unit_amount: amount
            },
            quantity: 1
          }
        ],
        mode: 'payment',
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          orderId: order.id,
          userId: order.userId,
          ...metadata
        },
        client_reference_id: order.id
      });

      logger.info(`Stripe Checkout Session created [${this.mode}]: ${session.id} for order ${order.id}`);

      return {
        transactionId: session.id,
        paymentUrl: session.url, // This is the URL the user can visit to complete payment
        clientSecret: session.client_secret, // For backward compatibility
        status: session.payment_status || 'pending',
        rawResponse: session
      };
    } catch (error) {
      logger.error(`Stripe payment initiation failed for order ${order.id}:`, error);
      throw new Error(`Stripe payment initiation failed: ${error.message}`);
    }
  }

  /**
   * Confirm Stripe payment
   * This is typically called via webhook, but can also be called directly
   * 
   * @param {Object} data - Payment Intent data or webhook event
   * @returns {Promise<Object>} Confirmed payment data
   */
  async confirmPayment(data) {
    try {
      let paymentIntent;

      // If data is a webhook event, extract payment intent
      if (data.type && data.data && data.data.object) {
        paymentIntent = data.data.object;
      } else if (data.id) {
        // If data is payment intent ID, retrieve it
        paymentIntent = await stripe.paymentIntents.retrieve(data.id);
      } else {
        // Assume data is payment intent object
        paymentIntent = data;
      }

      logger.info(`Stripe payment confirmed: ${paymentIntent.id}`);

      return {
        transactionId: paymentIntent.id,
        status: paymentIntent.status === 'succeeded' ? 'SUCCESS' : 'PENDING',
        rawResponse: paymentIntent
      };
    } catch (error) {
      logger.error('Stripe payment confirmation failed:', error);
      throw new Error(`Stripe payment confirmation failed: ${error.message}`);
    }
  }

  /**
   * Verify Stripe payment status
   * Supports both Payment Intent and Checkout Session
   * 
   * @param {string} transactionId - Payment Intent ID or Checkout Session ID
   * @returns {Promise<Object>} Payment status
   */
  async verifyPayment(transactionId) {
    try {
      // Try to retrieve as Checkout Session first (starts with cs_)
      if (transactionId.startsWith('cs_')) {
        const session = await stripe.checkout.sessions.retrieve(transactionId);
        
        const status = session.payment_status === 'paid' 
          ? 'SUCCESS' 
          : session.payment_status === 'unpaid' || session.payment_status === 'no_payment_required'
          ? 'PENDING'
          : 'FAILED';

        logger.info(`Stripe Checkout Session verified: ${transactionId} - ${status}`);

        return {
          transactionId: session.id,
          status: status,
          rawResponse: session
        };
      }
      
      // Otherwise, try as Payment Intent
      const paymentIntent = await stripe.paymentIntents.retrieve(transactionId);

      const status = paymentIntent.status === 'succeeded' 
        ? 'SUCCESS' 
        : paymentIntent.status === 'canceled' || paymentIntent.status === 'payment_failed'
        ? 'FAILED'
        : 'PENDING';

      logger.info(`Stripe payment verified: ${transactionId} - ${status}`);

      return {
        transactionId: paymentIntent.id,
        status: status,
        rawResponse: paymentIntent
      };
    } catch (error) {
      logger.error(`Stripe payment verification failed for ${transactionId}:`, error);
      throw new Error(`Stripe payment verification failed: ${error.message}`);
    }
  }
}

module.exports = StripeStrategy;

