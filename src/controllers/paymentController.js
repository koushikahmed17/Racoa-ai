const PaymentService = require('../services/paymentService');
const PaymentResponseDTO = require('../dto/response/PaymentResponseDTO');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');
const logger = require('../utils/logger');

const paymentService = new PaymentService();

/**
 * Initiate payment for an order
 * @route POST /api/payments/initiate
 * @access Private
 */
const initiatePayment = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { orderId, provider, metadata } = req.body;

  const result = await paymentService.initiatePayment(userId, orderId, provider, metadata);
  const paymentResponse = PaymentResponseDTO.fromEntity(result.payment);

  ApiResponse.success(res, 200, {
    payment: paymentResponse.toObject(),
    providerData: result.providerData
  }, 'Payment initiated successfully');
});

/**
 * Verify payment status
 * @route GET /api/payments/verify/:transactionId
 * @access Private
 */
const verifyPayment = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { transactionId } = req.params;

  const payment = await paymentService.verifyPaymentStatus(transactionId);

  // Security: Ensure user owns this payment
  if (payment.userId !== userId) {
    const ApiError = require('../utils/apiError');
    throw ApiError.forbidden('You can only verify your own payments');
  }

  const paymentResponse = PaymentResponseDTO.fromEntity(payment);

  ApiResponse.success(res, 200, paymentResponse.toObject(), 'Payment verified successfully');
});

/**
 * Get payment by ID
 * @route GET /api/payments/:id
 * @access Private
 */
const getPaymentById = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const payment = await paymentService.getPaymentById(userId, id);
  const paymentResponse = PaymentResponseDTO.fromEntity(payment);

  ApiResponse.success(res, 200, paymentResponse.toObject(), 'Payment retrieved successfully');
});

/**
 * Payment success redirect handler (from Stripe Checkout)
 * @route GET /api/payments/success
 * @access Public
 */
const paymentSuccess = asyncHandler(async (req, res) => {
  const { session_id, order_id } = req.query;

  // Handle case where Stripe placeholder wasn't replaced (shouldn't happen, but defensive)
  if (!session_id || session_id === '{CHECKOUT_SESSION_ID}') {
    // If we have order_id, try to find the payment by order
    if (order_id) {
      try {
        const PaymentRepository = require('../repositories/PaymentRepository');
        const paymentRepository = new PaymentRepository();
        const payment = await paymentRepository.findByOrderId(order_id);
        
        if (payment && payment.transactionId) {
          // Use the transaction ID from the payment record
          const paymentService = require('../services/paymentService');
          const verifiedPayment = await paymentService.verifyPaymentStatus(payment.transactionId);
          
          return res.status(200).send(`
            <!DOCTYPE html>
            <html>
            <head>
              <title>Payment Successful</title>
              <style>
                body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                .success { color: green; font-size: 24px; }
                .info { margin: 20px 0; }
              </style>
            </head>
            <body>
              <div class="success">✓ Payment Successful!</div>
              <div class="info">
                <p>Your payment has been processed successfully.</p>
                <p>Order ID: ${order_id}</p>
                <p>Transaction ID: ${payment.transactionId}</p>
              </div>
            </body>
            </html>
          `);
        }
      } catch (error) {
        logger.error('Error finding payment by order ID:', error);
      }
    }
    
    // If we can't find payment, show a generic success message
    // (webhook will handle the actual payment update)
    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Payment Processing</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
          .info { color: blue; font-size: 24px; }
        </style>
      </head>
      <body>
        <div class="info">Payment is being processed...</div>
        <div style="margin: 20px 0;">
          <p>Your payment is being verified. Please wait a moment.</p>
          ${order_id ? `<p>Order ID: ${order_id}</p>` : ''}
          <p>You will receive a confirmation shortly.</p>
        </div>
      </body>
      </html>
    `);
  }

  // Verify payment status directly with Stripe first
  try {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    
    // Retrieve Checkout Session from Stripe to get actual payment status
    const session = await stripe.checkout.sessions.retrieve(session_id);
    
    logger.info(`Stripe Checkout Session status: ${session.payment_status}, session status: ${session.status}`);
    
    // Only show success if payment is actually paid
    if (session.payment_status === 'paid') {
      // Payment is confirmed paid by Stripe, update our database
      try {
        await paymentService.verifyPaymentStatus(session_id);
      } catch (updateError) {
        logger.warn('Failed to update payment status in database, but payment is confirmed by Stripe:', updateError.message);
        // Continue to show success since Stripe confirmed payment
      }
      
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Payment Successful</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .success { color: green; font-size: 24px; font-weight: bold; }
            .info { margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="success">✓ Payment Successful!</div>
          <div class="info">
            <p>Your payment has been processed successfully.</p>
            <p>Order ID: ${order_id || session.metadata?.orderId || session.client_reference_id || 'N/A'}</p>
            <p>Transaction ID: ${session_id}</p>
          </div>
        </body>
        </html>
      `);
    } else if (session.payment_status === 'unpaid' && session.status === 'open') {
      // Payment session is still open but not paid - user might have cancelled or not completed
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Payment Not Completed</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .warning { color: orange; font-size: 24px; font-weight: bold; }
            .info { margin: 20px 0; }
            .link { color: #0074d4; text-decoration: underline; }
          </style>
        </head>
        <body>
          <div class="warning">⚠ Payment Not Completed</div>
          <div class="info">
            <p>Your payment session is still open but payment has not been completed.</p>
            <p>Order ID: ${order_id || session.metadata?.orderId || session.client_reference_id || 'N/A'}</p>
            <p>Transaction ID: ${session_id}</p>
            <p style="margin-top: 20px;">
              <a href="${session.url}" class="link">Click here to complete your payment</a>
            </p>
          </div>
        </body>
        </html>
      `);
    } else if (session.status === 'expired') {
      // Session expired
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Payment Session Expired</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .error { color: red; font-size: 24px; font-weight: bold; }
            .info { margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="error">✗ Payment Session Expired</div>
          <div class="info">
            <p>Your payment session has expired. Please initiate a new payment.</p>
            <p>Order ID: ${order_id || session.metadata?.orderId || session.client_reference_id || 'N/A'}</p>
          </div>
        </body>
        </html>
      `);
    } else {
      // Payment is in some other state (processing, etc.)
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Payment Processing</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .info { color: blue; font-size: 24px; font-weight: bold; }
            .details { margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="info">Payment is being processed...</div>
          <div class="details">
            <p>Your payment is being verified. Please wait a moment.</p>
            <p>Order ID: ${order_id || session.metadata?.orderId || session.client_reference_id || 'N/A'}</p>
            <p>Transaction ID: ${session_id}</p>
            <p style="font-size: 14px; color: #666; margin-top: 20px;">
              Status: ${session.payment_status} | Session: ${session.status}
            </p>
            <p style="font-size: 14px; color: #666;">
              You will receive a confirmation shortly.
            </p>
          </div>
        </body>
        </html>
      `);
    }
  } catch (error) {
    logger.error('Error verifying payment with Stripe:', error);
    
    // Fallback: Check database status
    try {
      const PaymentRepository = require('../repositories/PaymentRepository');
      const paymentRepository = new PaymentRepository();
      const payment = await paymentRepository.findByTransactionId(session_id);
      
      if (payment && payment.isSuccess()) {
        return res.status(200).send(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Payment Successful</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
              .success { color: green; font-size: 24px; font-weight: bold; }
              .info { margin: 20px 0; }
            </style>
          </head>
          <body>
            <div class="success">✓ Payment Successful!</div>
            <div class="info">
              <p>Your payment has been processed successfully.</p>
              <p>Order ID: ${order_id || payment.orderId}</p>
              <p>Transaction ID: ${session_id}</p>
            </div>
          </body>
          </html>
        `);
      }
    } catch (dbError) {
      logger.error('Error checking database:', dbError);
    }
    
    // Show processing message if we can't verify
    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Payment Processing</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
          .info { color: blue; font-size: 24px; font-weight: bold; }
          .details { margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="info">Payment is being processed...</div>
        <div class="details">
          <p>Your payment is being verified. Please wait a moment.</p>
          <p>Order ID: ${order_id || 'N/A'}</p>
          <p>Transaction ID: ${session_id}</p>
          <p style="font-size: 14px; color: #666; margin-top: 20px;">
            You will receive a confirmation shortly.
          </p>
        </div>
      </body>
      </html>
    `);
  }
});

/**
 * Payment cancel redirect handler (from Stripe Checkout)
 * @route GET /api/payments/cancel
 * @access Public
 */
const paymentCancel = asyncHandler(async (req, res) => {
  const { order_id } = req.query;

  res.status(200).send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Payment Cancelled</title>
      <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
        .cancel { color: orange; font-size: 24px; }
        .info { margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="cancel">Payment Cancelled</div>
      <div class="info">
        <p>Your payment was cancelled.</p>
        ${order_id ? `<p>Order ID: ${order_id}</p>` : ''}
        <p>You can try again later.</p>
      </div>
    </body>
    </html>
  `);
});

module.exports = {
  initiatePayment,
  verifyPayment,
  getPaymentById,
  paymentSuccess,
  paymentCancel
};




const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');
const logger = require('../utils/logger');

const paymentService = new PaymentService();

/**
 * Initiate payment for an order
 * @route POST /api/payments/initiate
 * @access Private
 */
const initiatePayment = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { orderId, provider, metadata } = req.body;

  const result = await paymentService.initiatePayment(userId, orderId, provider, metadata);
  const paymentResponse = PaymentResponseDTO.fromEntity(result.payment);

  ApiResponse.success(res, 200, {
    payment: paymentResponse.toObject(),
    providerData: result.providerData
  }, 'Payment initiated successfully');
});

/**
 * Verify payment status
 * @route GET /api/payments/verify/:transactionId
 * @access Private
 */
const verifyPayment = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { transactionId } = req.params;

  const payment = await paymentService.verifyPaymentStatus(transactionId);

  // Security: Ensure user owns this payment
  if (payment.userId !== userId) {
    const ApiError = require('../utils/apiError');
    throw ApiError.forbidden('You can only verify your own payments');
  }

  const paymentResponse = PaymentResponseDTO.fromEntity(payment);

  ApiResponse.success(res, 200, paymentResponse.toObject(), 'Payment verified successfully');
});

/**
 * Get payment by ID
 * @route GET /api/payments/:id
 * @access Private
 */
const getPaymentById = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const payment = await paymentService.getPaymentById(userId, id);
  const paymentResponse = PaymentResponseDTO.fromEntity(payment);

  ApiResponse.success(res, 200, paymentResponse.toObject(), 'Payment retrieved successfully');
});

/**
 * Payment success redirect handler (from Stripe Checkout)
 * @route GET /api/payments/success
 * @access Public
 */
const paymentSuccess = asyncHandler(async (req, res) => {
  const { session_id, order_id } = req.query;

  // Handle case where Stripe placeholder wasn't replaced (shouldn't happen, but defensive)
  if (!session_id || session_id === '{CHECKOUT_SESSION_ID}') {
    // If we have order_id, try to find the payment by order
    if (order_id) {
      try {
        const PaymentRepository = require('../repositories/PaymentRepository');
        const paymentRepository = new PaymentRepository();
        const payment = await paymentRepository.findByOrderId(order_id);
        
        if (payment && payment.transactionId) {
          // Use the transaction ID from the payment record
          const paymentService = require('../services/paymentService');
          const verifiedPayment = await paymentService.verifyPaymentStatus(payment.transactionId);
          
          return res.status(200).send(`
            <!DOCTYPE html>
            <html>
            <head>
              <title>Payment Successful</title>
              <style>
                body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                .success { color: green; font-size: 24px; }
                .info { margin: 20px 0; }
              </style>
            </head>
            <body>
              <div class="success">✓ Payment Successful!</div>
              <div class="info">
                <p>Your payment has been processed successfully.</p>
                <p>Order ID: ${order_id}</p>
                <p>Transaction ID: ${payment.transactionId}</p>
              </div>
            </body>
            </html>
          `);
        }
      } catch (error) {
        logger.error('Error finding payment by order ID:', error);
      }
    }
    
    // If we can't find payment, show a generic success message
    // (webhook will handle the actual payment update)
    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Payment Processing</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
          .info { color: blue; font-size: 24px; }
        </style>
      </head>
      <body>
        <div class="info">Payment is being processed...</div>
        <div style="margin: 20px 0;">
          <p>Your payment is being verified. Please wait a moment.</p>
          ${order_id ? `<p>Order ID: ${order_id}</p>` : ''}
          <p>You will receive a confirmation shortly.</p>
        </div>
      </body>
      </html>
    `);
  }

  // Verify payment status directly with Stripe first
  try {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    
    // Retrieve Checkout Session from Stripe to get actual payment status
    const session = await stripe.checkout.sessions.retrieve(session_id);
    
    logger.info(`Stripe Checkout Session status: ${session.payment_status}, session status: ${session.status}`);
    
    // Only show success if payment is actually paid
    if (session.payment_status === 'paid') {
      // Payment is confirmed paid by Stripe, update our database
      try {
        await paymentService.verifyPaymentStatus(session_id);
      } catch (updateError) {
        logger.warn('Failed to update payment status in database, but payment is confirmed by Stripe:', updateError.message);
        // Continue to show success since Stripe confirmed payment
      }
      
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Payment Successful</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .success { color: green; font-size: 24px; font-weight: bold; }
            .info { margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="success">✓ Payment Successful!</div>
          <div class="info">
            <p>Your payment has been processed successfully.</p>
            <p>Order ID: ${order_id || session.metadata?.orderId || session.client_reference_id || 'N/A'}</p>
            <p>Transaction ID: ${session_id}</p>
          </div>
        </body>
        </html>
      `);
    } else if (session.payment_status === 'unpaid' && session.status === 'open') {
      // Payment session is still open but not paid - user might have cancelled or not completed
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Payment Not Completed</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .warning { color: orange; font-size: 24px; font-weight: bold; }
            .info { margin: 20px 0; }
            .link { color: #0074d4; text-decoration: underline; }
          </style>
        </head>
        <body>
          <div class="warning">⚠ Payment Not Completed</div>
          <div class="info">
            <p>Your payment session is still open but payment has not been completed.</p>
            <p>Order ID: ${order_id || session.metadata?.orderId || session.client_reference_id || 'N/A'}</p>
            <p>Transaction ID: ${session_id}</p>
            <p style="margin-top: 20px;">
              <a href="${session.url}" class="link">Click here to complete your payment</a>
            </p>
          </div>
        </body>
        </html>
      `);
    } else if (session.status === 'expired') {
      // Session expired
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Payment Session Expired</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .error { color: red; font-size: 24px; font-weight: bold; }
            .info { margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="error">✗ Payment Session Expired</div>
          <div class="info">
            <p>Your payment session has expired. Please initiate a new payment.</p>
            <p>Order ID: ${order_id || session.metadata?.orderId || session.client_reference_id || 'N/A'}</p>
          </div>
        </body>
        </html>
      `);
    } else {
      // Payment is in some other state (processing, etc.)
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Payment Processing</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .info { color: blue; font-size: 24px; font-weight: bold; }
            .details { margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="info">Payment is being processed...</div>
          <div class="details">
            <p>Your payment is being verified. Please wait a moment.</p>
            <p>Order ID: ${order_id || session.metadata?.orderId || session.client_reference_id || 'N/A'}</p>
            <p>Transaction ID: ${session_id}</p>
            <p style="font-size: 14px; color: #666; margin-top: 20px;">
              Status: ${session.payment_status} | Session: ${session.status}
            </p>
            <p style="font-size: 14px; color: #666;">
              You will receive a confirmation shortly.
            </p>
          </div>
        </body>
        </html>
      `);
    }
  } catch (error) {
    logger.error('Error verifying payment with Stripe:', error);
    
    // Fallback: Check database status
    try {
      const PaymentRepository = require('../repositories/PaymentRepository');
      const paymentRepository = new PaymentRepository();
      const payment = await paymentRepository.findByTransactionId(session_id);
      
      if (payment && payment.isSuccess()) {
        return res.status(200).send(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Payment Successful</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
              .success { color: green; font-size: 24px; font-weight: bold; }
              .info { margin: 20px 0; }
            </style>
          </head>
          <body>
            <div class="success">✓ Payment Successful!</div>
            <div class="info">
              <p>Your payment has been processed successfully.</p>
              <p>Order ID: ${order_id || payment.orderId}</p>
              <p>Transaction ID: ${session_id}</p>
            </div>
          </body>
          </html>
        `);
      }
    } catch (dbError) {
      logger.error('Error checking database:', dbError);
    }
    
    // Show processing message if we can't verify
    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Payment Processing</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
          .info { color: blue; font-size: 24px; font-weight: bold; }
          .details { margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="info">Payment is being processed...</div>
        <div class="details">
          <p>Your payment is being verified. Please wait a moment.</p>
          <p>Order ID: ${order_id || 'N/A'}</p>
          <p>Transaction ID: ${session_id}</p>
          <p style="font-size: 14px; color: #666; margin-top: 20px;">
            You will receive a confirmation shortly.
          </p>
        </div>
      </body>
      </html>
    `);
  }
});

/**
 * Payment cancel redirect handler (from Stripe Checkout)
 * @route GET /api/payments/cancel
 * @access Public
 */
const paymentCancel = asyncHandler(async (req, res) => {
  const { order_id } = req.query;

  res.status(200).send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Payment Cancelled</title>
      <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
        .cancel { color: orange; font-size: 24px; }
        .info { margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="cancel">Payment Cancelled</div>
      <div class="info">
        <p>Your payment was cancelled.</p>
        ${order_id ? `<p>Order ID: ${order_id}</p>` : ''}
        <p>You can try again later.</p>
      </div>
    </body>
    </html>
  `);
});

module.exports = {
  initiatePayment,
  verifyPayment,
  getPaymentById,
  paymentSuccess,
  paymentCancel
};



