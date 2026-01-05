const PaymentService = require('../services/paymentService');
const stripeConfig = require('../config/stripe');
const bkashConfig = require('../config/bkash');
const logger = require('../utils/logger');
const asyncHandler = require('../middleware/asyncHandler');

const paymentService = new PaymentService();

/**
 * Handle Stripe webhook events
 * Verifies webhook signature and processes payment events
 * Supports both test and live mode webhooks
 * 
 * @route POST /api/webhooks/stripe
 * @access Public (but verified via signature)
 */
const stripeWebhookHandler = asyncHandler(async (req, res) => {
  const stripe = require('stripe')(stripeConfig.getSecretKey());
  const sig = req.headers['stripe-signature'];
  const webhookSecret = stripeConfig.getWebhookSecret();

  if (!webhookSecret) {
    logger.error('Stripe webhook secret not configured');
    return res.status(500).json({ error: 'Webhook secret not configured' });
  }

  let event;

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    logger.error(`Stripe webhook signature verification failed: ${err.message}`);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  logger.info(`Stripe webhook received [${stripeConfig.getMode()}]: ${event.type}`);

  try {
    // Handle different event types
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handleStripePaymentSuccess(event);
        break;

      case 'payment_intent.payment_failed':
        await handleStripePaymentFailure(event);
        break;

      case 'payment_intent.canceled':
        await handleStripePaymentFailure(event);
        break;

      case 'checkout.session.completed':
        await handleStripeCheckoutSuccess(event);
        break;

      default:
        logger.info(`Unhandled Stripe event type: ${event.type}`);
    }

    // Return success to Stripe
    res.json({ received: true });
  } catch (error) {
    logger.error('Error processing Stripe webhook:', error);
    // Return 200 to prevent Stripe from retrying
    // Log error for manual investigation
    res.status(200).json({ received: true, error: error.message });
  }
});

/**
 * Handle successful Stripe payment
 * @param {Object} event - Stripe webhook event
 */
async function handleStripePaymentSuccess(event) {
  const paymentIntent = event.data.object;
  const transactionId = paymentIntent.id;

  logger.info(`Processing successful Stripe payment: ${transactionId}`);

  // Find payment by transaction ID
  const payment = await paymentService.getPaymentByTransactionId(transactionId);

  if (!payment) {
    logger.warn(`Payment not found for Stripe transaction: ${transactionId}`);
    return;
  }

  // Handle payment success
  await paymentService.handlePaymentSuccess(payment.id, {
    rawResponse: paymentIntent
  });

  logger.info(`Stripe payment ${transactionId} processed successfully`);
}

/**
 * Handle failed Stripe payment
 * @param {Object} event - Stripe webhook event
 */
async function handleStripePaymentFailure(event) {
  const paymentIntent = event.data.object;
  const transactionId = paymentIntent.id;

  logger.info(`Processing failed Stripe payment: ${transactionId}`);

  // Find payment by transaction ID
  const payment = await paymentService.getPaymentByTransactionId(transactionId);

  if (!payment) {
    logger.warn(`Payment not found for Stripe transaction: ${transactionId}`);
    return;
  }

  // Handle payment failure
  await paymentService.handlePaymentFailure(payment.id, {
    rawResponse: paymentIntent
  });

  logger.info(`Stripe payment ${transactionId} marked as failed`);
}

/**
 * Handle successful Stripe Checkout Session
 * @param {Object} event - Stripe webhook event
 */
async function handleStripeCheckoutSuccess(event) {
  const session = event.data.object;
  const sessionId = session.id;
  const orderId = session.metadata?.orderId || session.client_reference_id;

  logger.info(`Processing successful Stripe Checkout Session: ${sessionId} for order ${orderId}`);

  if (!orderId) {
    logger.warn(`Order ID not found in Checkout Session: ${sessionId}`);
    return;
  }

  // Find payment by session ID (transactionId)
  const payment = await paymentService.getPaymentByTransactionId(sessionId);

  if (!payment) {
    logger.warn(`Payment not found for Stripe Checkout Session: ${sessionId}`);
    return;
  }

  // Handle payment success
  await paymentService.handlePaymentSuccess(payment.id, {
    rawResponse: session
  });

  logger.info(`Stripe Checkout Session ${sessionId} processed successfully`);
}

/**
 * Handle bKash webhook/callback
 * Processes bKash payment callbacks after user completes payment
 * 
 * @route POST /api/webhooks/bkash
 * @access Public (verified via payment ID)
 */
const bkashWebhookHandler = asyncHandler(async (req, res) => {
  const { paymentID, status, transactionStatus } = req.body;
  
  logger.info(`bKash webhook received [${bkashConfig.getMode()}]: paymentID=${paymentID}, status=${status || transactionStatus}`);

  if (!paymentID) {
    logger.error('bKash webhook: Missing paymentID');
    return res.status(400).json({ error: 'Payment ID is required' });
  }

  try {
    // Find payment by transaction ID
    const payment = await paymentService.getPaymentByTransactionId(paymentID);

    if (!payment) {
      logger.warn(`bKash webhook: Payment not found for transaction: ${paymentID}`);
      return res.status(404).json({ error: 'Payment not found' });
    }

    // Determine payment status from bKash response
    const bkashStatus = status || transactionStatus;
    const isSuccess = bkashStatus === 'success' || bkashStatus === 'Success' || 
                     (req.body.statusCode === '0000');

    if (isSuccess) {
      // Handle successful payment
      await paymentService.handlePaymentSuccess(payment.id, {
        rawResponse: req.body
      });
      logger.info(`bKash payment ${paymentID} processed successfully`);
    } else {
      // Handle failed payment
      await paymentService.handlePaymentFailure(payment.id, {
        rawResponse: req.body
      });
      logger.info(`bKash payment ${paymentID} marked as failed`);
    }

    // Return success to bKash
    res.json({ 
      received: true,
      paymentID: paymentID,
      status: isSuccess ? 'SUCCESS' : 'FAILED'
    });
  } catch (error) {
    logger.error('Error processing bKash webhook:', error);
    // Return 200 to prevent bKash from retrying
    res.status(200).json({ 
      received: true, 
      error: error.message 
    });
  }
});

module.exports = {
  stripeWebhookHandler,
  bkashWebhookHandler
};


const bkashConfig = require('../config/bkash');
const logger = require('../utils/logger');
const asyncHandler = require('../middleware/asyncHandler');

const paymentService = new PaymentService();

/**
 * Handle Stripe webhook events
 * Verifies webhook signature and processes payment events
 * Supports both test and live mode webhooks
 * 
 * @route POST /api/webhooks/stripe
 * @access Public (but verified via signature)
 */
const stripeWebhookHandler = asyncHandler(async (req, res) => {
  const stripe = require('stripe')(stripeConfig.getSecretKey());
  const sig = req.headers['stripe-signature'];
  const webhookSecret = stripeConfig.getWebhookSecret();

  if (!webhookSecret) {
    logger.error('Stripe webhook secret not configured');
    return res.status(500).json({ error: 'Webhook secret not configured' });
  }

  let event;

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    logger.error(`Stripe webhook signature verification failed: ${err.message}`);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  logger.info(`Stripe webhook received [${stripeConfig.getMode()}]: ${event.type}`);

  try {
    // Handle different event types
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handleStripePaymentSuccess(event);
        break;

      case 'payment_intent.payment_failed':
        await handleStripePaymentFailure(event);
        break;

      case 'payment_intent.canceled':
        await handleStripePaymentFailure(event);
        break;

      case 'checkout.session.completed':
        await handleStripeCheckoutSuccess(event);
        break;

      default:
        logger.info(`Unhandled Stripe event type: ${event.type}`);
    }

    // Return success to Stripe
    res.json({ received: true });
  } catch (error) {
    logger.error('Error processing Stripe webhook:', error);
    // Return 200 to prevent Stripe from retrying
    // Log error for manual investigation
    res.status(200).json({ received: true, error: error.message });
  }
});

/**
 * Handle successful Stripe payment
 * @param {Object} event - Stripe webhook event
 */
async function handleStripePaymentSuccess(event) {
  const paymentIntent = event.data.object;
  const transactionId = paymentIntent.id;

  logger.info(`Processing successful Stripe payment: ${transactionId}`);

  // Find payment by transaction ID
  const payment = await paymentService.getPaymentByTransactionId(transactionId);

  if (!payment) {
    logger.warn(`Payment not found for Stripe transaction: ${transactionId}`);
    return;
  }

  // Handle payment success
  await paymentService.handlePaymentSuccess(payment.id, {
    rawResponse: paymentIntent
  });

  logger.info(`Stripe payment ${transactionId} processed successfully`);
}

/**
 * Handle failed Stripe payment
 * @param {Object} event - Stripe webhook event
 */
async function handleStripePaymentFailure(event) {
  const paymentIntent = event.data.object;
  const transactionId = paymentIntent.id;

  logger.info(`Processing failed Stripe payment: ${transactionId}`);

  // Find payment by transaction ID
  const payment = await paymentService.getPaymentByTransactionId(transactionId);

  if (!payment) {
    logger.warn(`Payment not found for Stripe transaction: ${transactionId}`);
    return;
  }

  // Handle payment failure
  await paymentService.handlePaymentFailure(payment.id, {
    rawResponse: paymentIntent
  });

  logger.info(`Stripe payment ${transactionId} marked as failed`);
}

/**
 * Handle successful Stripe Checkout Session
 * @param {Object} event - Stripe webhook event
 */
async function handleStripeCheckoutSuccess(event) {
  const session = event.data.object;
  const sessionId = session.id;
  const orderId = session.metadata?.orderId || session.client_reference_id;

  logger.info(`Processing successful Stripe Checkout Session: ${sessionId} for order ${orderId}`);

  if (!orderId) {
    logger.warn(`Order ID not found in Checkout Session: ${sessionId}`);
    return;
  }

  // Find payment by session ID (transactionId)
  const payment = await paymentService.getPaymentByTransactionId(sessionId);

  if (!payment) {
    logger.warn(`Payment not found for Stripe Checkout Session: ${sessionId}`);
    return;
  }

  // Handle payment success
  await paymentService.handlePaymentSuccess(payment.id, {
    rawResponse: session
  });

  logger.info(`Stripe Checkout Session ${sessionId} processed successfully`);
}

/**
 * Handle bKash webhook/callback
 * Processes bKash payment callbacks after user completes payment
 * 
 * @route POST /api/webhooks/bkash
 * @access Public (verified via payment ID)
 */
const bkashWebhookHandler = asyncHandler(async (req, res) => {
  const { paymentID, status, transactionStatus } = req.body;
  
  logger.info(`bKash webhook received [${bkashConfig.getMode()}]: paymentID=${paymentID}, status=${status || transactionStatus}`);

  if (!paymentID) {
    logger.error('bKash webhook: Missing paymentID');
    return res.status(400).json({ error: 'Payment ID is required' });
  }

  try {
    // Find payment by transaction ID
    const payment = await paymentService.getPaymentByTransactionId(paymentID);

    if (!payment) {
      logger.warn(`bKash webhook: Payment not found for transaction: ${paymentID}`);
      return res.status(404).json({ error: 'Payment not found' });
    }

    // Determine payment status from bKash response
    const bkashStatus = status || transactionStatus;
    const isSuccess = bkashStatus === 'success' || bkashStatus === 'Success' || 
                     (req.body.statusCode === '0000');

    if (isSuccess) {
      // Handle successful payment
      await paymentService.handlePaymentSuccess(payment.id, {
        rawResponse: req.body
      });
      logger.info(`bKash payment ${paymentID} processed successfully`);
    } else {
      // Handle failed payment
      await paymentService.handlePaymentFailure(payment.id, {
        rawResponse: req.body
      });
      logger.info(`bKash payment ${paymentID} marked as failed`);
    }

    // Return success to bKash
    res.json({ 
      received: true,
      paymentID: paymentID,
      status: isSuccess ? 'SUCCESS' : 'FAILED'
    });
  } catch (error) {
    logger.error('Error processing bKash webhook:', error);
    // Return 200 to prevent bKash from retrying
    res.status(200).json({ 
      received: true, 
      error: error.message 
    });
  }
});

module.exports = {
  stripeWebhookHandler,
  bkashWebhookHandler
};

