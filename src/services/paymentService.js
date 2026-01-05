const PaymentRepository = require('../repositories/PaymentRepository');
const OrderRepository = require('../repositories/OrderRepository');
const OrderService = require('./orderService');
const PaymentFactory = require('./payment/PaymentFactory');
const PaymentContext = require('./payment/PaymentContext');
const Payment = require('../core/entities/Payment');
const PaymentStatus = require('../constants/paymentStatus');
const PaymentProvider = require('../constants/paymentProvider');
const OrderStatus = require('../constants/orderStatus');
const ApiError = require('../utils/apiError');
const { prisma } = require('../config/database');
const logger = require('../utils/logger');

/**
 * PaymentService
 * Handles payment business logic
 * Integrates Strategy Pattern for multiple payment providers
 * Coordinates with OrderService and stock management
 */
class PaymentService {
  constructor() {
    this.paymentRepository = new PaymentRepository();
    this.orderRepository = new OrderRepository();
    this.orderService = new OrderService();
  }

  /**
   * Initiate payment for an order
   * Creates payment record and initiates payment with selected provider
   * 
   * @param {string} userId - User ID
   * @param {string} orderId - Order ID
   * @param {string} provider - Payment provider (STRIPE, BKASH)
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<Object>} Payment initiation result
   */
  async initiatePayment(userId, orderId, provider, metadata = {}) {
    // Validate inputs
    if (!userId) {
      throw ApiError.badRequest('User ID is required');
    }

    if (!orderId) {
      throw ApiError.badRequest('Order ID is required');
    }

    if (!provider) {
      throw ApiError.badRequest('Payment provider is required');
    }

    // Validate provider
    if (!PaymentFactory.isProviderSupported(provider)) {
      throw ApiError.badRequest(`Unsupported payment provider: ${provider}`);
    }

    // Get order
    let order = await this.orderRepository.findById(orderId);

    if (!order) {
      throw ApiError.notFound('Order not found');
    }

    // Ensure order is an Order entity instance
    const Order = require('../core/entities/Order');
    
    // Check if order is already an Order entity
    if (!(order instanceof Order)) {
      logger.warn('Order from repository is not an Order entity instance, converting...', {
        orderType: typeof order,
        orderConstructor: order.constructor?.name,
        hasGetTotalAmount: typeof order.getTotalAmount === 'function',
        orderDataKeys: Object.keys(order || {})
      });
      
      try {
        // Ensure orderItems field exists (Prisma might return it as orderItems)
        if (!order.orderItems && order.order_items) {
          order.orderItems = order.order_items;
        }
        
        order = new Order(order);
      } catch (error) {
        logger.error('Failed to instantiate Order entity:', {
          error: error.message,
          stack: error.stack,
          orderData: {
            id: order?.id,
            userId: order?.userId,
            hasOrderItems: !!order?.orderItems,
            hasOrder_items: !!order?.order_items,
            total: order?.total,
            subtotal: order?.subtotal,
            tax: order?.tax
          }
        });
        throw ApiError.internal(`Failed to create Order entity: ${error.message}`);
      }
    }
    
    // Verify the order has the required methods
    if (typeof order.getTotalAmount !== 'function') {
      logger.error('Order entity missing getTotalAmount method after instantiation', {
        orderType: typeof order,
        orderConstructor: order.constructor?.name,
        orderKeys: Object.keys(order),
        orderPrototype: Object.getOwnPropertyNames(Object.getPrototypeOf(order)),
        isOrderInstance: order instanceof Order
      });
      throw ApiError.internal('Order entity is not properly instantiated');
    }

    // Security: Users can only pay for their own orders
    if (order.userId !== userId) {
      throw ApiError.forbidden('You can only pay for your own orders');
    }

    // Business rule: Only pending orders can be paid
    if (!order.isPending()) {
      throw ApiError.badRequest(`Cannot pay for order with status: ${order.status}`);
    }

    // Check if payment already exists
    const existingPayment = await this.paymentRepository.findByOrderId(orderId);
    if (existingPayment) {
      // Allow re-initiating payment if it's still pending or failed
      if (existingPayment.isPending() || existingPayment.isFailed()) {
        logger.info(`Re-initiating payment for order ${orderId}. Previous payment status: ${existingPayment.status}`);
        // Continue with payment initiation - will update existing payment
      } else if (existingPayment.isSuccess()) {
        throw ApiError.conflict('Payment already completed for this order');
      } else {
        throw ApiError.conflict('Payment already exists for this order');
      }
    }

    try {
      // Re-fetch order to ensure it's fresh and properly instantiated
      // This is important if we're re-initiating a payment
      let freshOrder = await this.orderRepository.findById(orderId);
      if (!freshOrder) {
        throw ApiError.notFound('Order not found');
      }
      
      // Ensure freshOrder is an Order entity instance
      const Order = require('../core/entities/Order');
      if (!(freshOrder instanceof Order)) {
        logger.warn('Fresh order from repository is not an Order entity instance, converting...');
        if (!freshOrder.orderItems && freshOrder.order_items) {
          freshOrder.orderItems = freshOrder.order_items;
        }
        freshOrder = new Order(freshOrder);
      }
      
      // CRITICAL: Ensure getTotalAmount method exists
      // If it doesn't, something went wrong with Order instantiation
      if (typeof freshOrder.getTotalAmount !== 'function') {
        logger.error('Order does not have getTotalAmount method - attempting to fix...', {
          orderId: freshOrder.id,
          orderType: typeof freshOrder,
          orderConstructor: freshOrder.constructor?.name,
          orderPrototype: Object.getOwnPropertyNames(Object.getPrototypeOf(freshOrder || {})),
          isOrderInstance: freshOrder instanceof Order,
          orderKeys: Object.keys(freshOrder || {})
        });
        
        // Try to recreate the Order entity
        try {
          const orderData = {
            id: freshOrder.id,
            userId: freshOrder.userId,
            subtotal: freshOrder.subtotal,
            tax: freshOrder.tax,
            total: freshOrder.total,
            totalAmount: freshOrder.totalAmount,
            status: freshOrder.status,
            createdAt: freshOrder.createdAt,
            updatedAt: freshOrder.updatedAt,
            orderItems: freshOrder.items || freshOrder.orderItems || [],
            user: freshOrder.user,
            payment: freshOrder.payment
          };
          freshOrder = new Order(orderData);
          
          // Check again
          if (typeof freshOrder.getTotalAmount !== 'function') {
            throw new Error('Failed to create Order entity with getTotalAmount method');
          }
          logger.info('Successfully recreated Order entity');
        } catch (recreateError) {
          logger.error('Failed to recreate Order entity:', recreateError);
          throw ApiError.internal(`Order entity is missing required methods: ${recreateError.message}`);
        }
      }
      
      // Create payment strategy using Factory Pattern
      const strategy = PaymentFactory.createStrategy(provider);
      const paymentContext = new PaymentContext(strategy);

      // Initiate payment with provider using the fresh order
      const paymentResult = await paymentContext.initiatePayment(freshOrder, {
        userId,
        orderId,
        ...metadata
      });

      // Create or update payment record in database
      const payment = await prisma.$transaction(async (tx) => {
        let paymentRecord;
        
        if (existingPayment) {
          // Update existing payment
          paymentRecord = await this.paymentRepository.updatePaymentStatus(
            existingPayment.id,
            PaymentStatus.PENDING,
            paymentResult.rawResponse,
            tx
          );
          
          // Update transaction ID if provided
          if (paymentResult.transactionId && paymentResult.transactionId !== existingPayment.transactionId) {
            await tx.payment.update({
              where: { id: existingPayment.id },
              data: { transactionId: paymentResult.transactionId }
            });
            paymentRecord.transactionId = paymentResult.transactionId;
          }
          
          logger.info(`Payment re-initiated: ${paymentRecord.id} for order ${orderId} with ${provider}`);
        } else {
          // Create new payment
          paymentRecord = await this.paymentRepository.createPayment(
            {
              orderId,
              userId,
              provider: provider.toUpperCase(),
              transactionId: paymentResult.transactionId,
              status: PaymentStatus.PENDING,
              rawResponse: paymentResult.rawResponse
            },
            tx
          );

          logger.info(`Payment initiated: ${paymentRecord.id} for order ${orderId} with ${provider}`);
        }
        
        return paymentRecord;
      });

      // Return payment data with provider-specific response
      return {
        payment: payment.toObject(),
        providerData: {
          transactionId: paymentResult.transactionId,
          clientSecret: paymentResult.clientSecret,
          paymentUrl: paymentResult.paymentUrl,
          status: paymentResult.status
        }
      };
    } catch (error) {
      logger.error(`Payment initiation failed for order ${orderId}:`, {
        message: error.message,
        stack: error.stack,
        code: error.code,
        meta: error.meta
      });
      // Re-throw ApiError as-is
      if (error instanceof ApiError) {
        throw error;
      }
      throw ApiError.internal(`Failed to initiate payment: ${error.message}`);
    }
  }

  /**
   * Handle successful payment
   * Updates payment status, order status, and reduces stock
   * 
   * @param {string} paymentId - Payment ID
   * @param {Object} providerData - Provider-specific payment data
   * @returns {Promise<Payment>} Updated payment entity
   */
  async handlePaymentSuccess(paymentId, providerData = {}) {
    if (!paymentId) {
      throw ApiError.badRequest('Payment ID is required');
    }

    try {
      const result = await prisma.$transaction(async (tx) => {
        // Get payment
        const payment = await this.paymentRepository.findById(paymentId, {}, tx);

        if (!payment) {
          throw ApiError.notFound('Payment not found');
        }

        // Idempotency: If already successful, return early
        if (payment.isSuccess()) {
          logger.info(`Payment ${paymentId} already marked as successful`);
          return payment;
        }

        // Validate orderId exists
        if (!payment.orderId) {
          logger.error(`Payment ${paymentId} has no orderId`);
          throw ApiError.badRequest('Payment is missing order ID');
        }

        // Update payment status
        const updatedPayment = await this.paymentRepository.updatePaymentStatus(
          paymentId,
          PaymentStatus.SUCCESS,
          providerData.rawResponse || payment.rawResponse,
          tx
        );

        // Update order status to PAID
        try {
          await this.orderRepository.updateStatus(
            payment.orderId,
            OrderStatus.PAID,
            tx
          );
          logger.info(`Payment ${paymentId} marked as successful, order ${payment.orderId} updated to PAID`);
        } catch (orderError) {
          logger.error(`Failed to update order ${payment.orderId} status to PAID:`, {
            error: orderError.message,
            stack: orderError.stack,
            orderId: payment.orderId
          });
          throw ApiError.internal(`Failed to update order status: ${orderError.message}`);
        }

        return updatedPayment;
      });

      // Reduce stock after successful payment (outside transaction for better error handling)
      try {
        await this.orderService.reduceStockAfterPayment(result.orderId);
        logger.info(`Stock reduced for order ${result.orderId} after successful payment`);
      } catch (stockError) {
        // Log error but don't fail the payment
        // Stock reduction can be retried manually if needed
        logger.error(`Failed to reduce stock for order ${result.orderId}:`, stockError);
      }

      return result;
    } catch (error) {
      logger.error(`Failed to handle payment success for ${paymentId}:`, {
        error: error.message,
        stack: error.stack,
        paymentId,
        orderId: error.orderId || 'unknown',
        errorCode: error.code,
        errorMeta: error.meta
      });
      throw error instanceof ApiError ? error : ApiError.internal(`Failed to handle payment success: ${error.message}`);
    }
  }

  /**
   * Handle failed payment
   * Updates payment status and optionally order status
   * 
   * @param {string} paymentId - Payment ID
   * @param {Object} providerData - Provider-specific payment data
   * @returns {Promise<Payment>} Updated payment entity
   */
  async handlePaymentFailure(paymentId, providerData = {}) {
    if (!paymentId) {
      throw ApiError.badRequest('Payment ID is required');
    }

    try {
      return await prisma.$transaction(async (tx) => {
        // Get payment
        const payment = await this.paymentRepository.findById(paymentId, {}, tx);

        if (!payment) {
          throw ApiError.notFound('Payment not found');
        }

        // Idempotency: If already failed, return early
        if (payment.isFailed()) {
          logger.info(`Payment ${paymentId} already marked as failed`);
          return payment;
        }

        // Update payment status
        const updatedPayment = await this.paymentRepository.updatePaymentStatus(
          paymentId,
          PaymentStatus.FAILED,
          providerData.rawResponse || payment.rawResponse,
          tx
        );

        logger.info(`Payment ${paymentId} marked as failed`);

        return updatedPayment;
      });
    } catch (error) {
      logger.error(`Failed to handle payment failure for ${paymentId}:`, error);
      throw error instanceof ApiError ? error : ApiError.internal('Failed to handle payment failure');
    }
  }

  /**
   * Verify payment status with provider
   * Queries provider to get current payment status and updates database
   * 
   * @param {string} transactionId - Provider transaction ID
   * @returns {Promise<Payment>} Updated payment entity
   */
  async verifyPaymentStatus(transactionId) {
    if (!transactionId) {
      throw ApiError.badRequest('Transaction ID is required');
    }

    try {
      // Get payment by transaction ID
      const payment = await this.paymentRepository.findByTransactionId(transactionId);

      if (!payment) {
        throw ApiError.notFound('Payment not found');
      }

      // Create strategy and verify with provider
      const strategy = PaymentFactory.createStrategy(payment.provider);
      const paymentContext = new PaymentContext(strategy);

      const verificationResult = await paymentContext.verifyPayment(transactionId);

      // Update payment status based on verification
      if (verificationResult.status === 'SUCCESS' && !payment.isSuccess()) {
        return await this.handlePaymentSuccess(payment.id, {
          rawResponse: verificationResult.rawResponse
        });
      } else if (verificationResult.status === 'FAILED' && !payment.isFailed()) {
        return await this.handlePaymentFailure(payment.id, {
          rawResponse: verificationResult.rawResponse
        });
      }

      // Update raw response even if status hasn't changed
      await this.paymentRepository.updatePaymentStatus(
        payment.id,
        payment.status,
        verificationResult.rawResponse
      );

      return payment;
    } catch (error) {
      logger.error(`Payment verification failed for transaction ${transactionId}:`, error);
      throw error instanceof ApiError ? error : ApiError.internal('Failed to verify payment status');
    }
  }

  /**
   * Get payment by ID
   * Ensures user can only access their own payments
   * 
   * @param {string} userId - User ID
   * @param {string} paymentId - Payment ID
   * @returns {Promise<Payment>} Payment entity
   */
  async getPaymentById(userId, paymentId) {
    if (!userId) {
      throw ApiError.badRequest('User ID is required');
    }

    if (!paymentId) {
      throw ApiError.badRequest('Payment ID is required');
    }

    const payment = await this.paymentRepository.findById(paymentId);

    if (!payment) {
      throw ApiError.notFound('Payment not found');
    }

    // Security: Users can only access their own payments
    if (payment.userId !== userId) {
      throw ApiError.forbidden('You can only access your own payments');
    }

    return payment;
  }

  /**
   * Get payments by transaction ID
   * Used for webhook processing
   * 
   * @param {string} transactionId - Transaction ID
   * @returns {Promise<Payment|null>} Payment entity or null
   */
  async getPaymentByTransactionId(transactionId) {
    if (!transactionId) {
      throw ApiError.badRequest('Transaction ID is required');
    }

    return await this.paymentRepository.findByTransactionId(transactionId);
  }
}

module.exports = PaymentService;




const OrderService = require('./orderService');
const PaymentFactory = require('./payment/PaymentFactory');
const PaymentContext = require('./payment/PaymentContext');
const Payment = require('../core/entities/Payment');
const PaymentStatus = require('../constants/paymentStatus');
const PaymentProvider = require('../constants/paymentProvider');
const OrderStatus = require('../constants/orderStatus');
const ApiError = require('../utils/apiError');
const { prisma } = require('../config/database');
const logger = require('../utils/logger');

/**
 * PaymentService
 * Handles payment business logic
 * Integrates Strategy Pattern for multiple payment providers
 * Coordinates with OrderService and stock management
 */
class PaymentService {
  constructor() {
    this.paymentRepository = new PaymentRepository();
    this.orderRepository = new OrderRepository();
    this.orderService = new OrderService();
  }

  /**
   * Initiate payment for an order
   * Creates payment record and initiates payment with selected provider
   * 
   * @param {string} userId - User ID
   * @param {string} orderId - Order ID
   * @param {string} provider - Payment provider (STRIPE, BKASH)
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<Object>} Payment initiation result
   */
  async initiatePayment(userId, orderId, provider, metadata = {}) {
    // Validate inputs
    if (!userId) {
      throw ApiError.badRequest('User ID is required');
    }

    if (!orderId) {
      throw ApiError.badRequest('Order ID is required');
    }

    if (!provider) {
      throw ApiError.badRequest('Payment provider is required');
    }

    // Validate provider
    if (!PaymentFactory.isProviderSupported(provider)) {
      throw ApiError.badRequest(`Unsupported payment provider: ${provider}`);
    }

    // Get order
    let order = await this.orderRepository.findById(orderId);

    if (!order) {
      throw ApiError.notFound('Order not found');
    }

    // Ensure order is an Order entity instance
    const Order = require('../core/entities/Order');
    
    // Check if order is already an Order entity
    if (!(order instanceof Order)) {
      logger.warn('Order from repository is not an Order entity instance, converting...', {
        orderType: typeof order,
        orderConstructor: order.constructor?.name,
        hasGetTotalAmount: typeof order.getTotalAmount === 'function',
        orderDataKeys: Object.keys(order || {})
      });
      
      try {
        // Ensure orderItems field exists (Prisma might return it as orderItems)
        if (!order.orderItems && order.order_items) {
          order.orderItems = order.order_items;
        }
        
        order = new Order(order);
      } catch (error) {
        logger.error('Failed to instantiate Order entity:', {
          error: error.message,
          stack: error.stack,
          orderData: {
            id: order?.id,
            userId: order?.userId,
            hasOrderItems: !!order?.orderItems,
            hasOrder_items: !!order?.order_items,
            total: order?.total,
            subtotal: order?.subtotal,
            tax: order?.tax
          }
        });
        throw ApiError.internal(`Failed to create Order entity: ${error.message}`);
      }
    }
    
    // Verify the order has the required methods
    if (typeof order.getTotalAmount !== 'function') {
      logger.error('Order entity missing getTotalAmount method after instantiation', {
        orderType: typeof order,
        orderConstructor: order.constructor?.name,
        orderKeys: Object.keys(order),
        orderPrototype: Object.getOwnPropertyNames(Object.getPrototypeOf(order)),
        isOrderInstance: order instanceof Order
      });
      throw ApiError.internal('Order entity is not properly instantiated');
    }

    // Security: Users can only pay for their own orders
    if (order.userId !== userId) {
      throw ApiError.forbidden('You can only pay for your own orders');
    }

    // Business rule: Only pending orders can be paid
    if (!order.isPending()) {
      throw ApiError.badRequest(`Cannot pay for order with status: ${order.status}`);
    }

    // Check if payment already exists
    const existingPayment = await this.paymentRepository.findByOrderId(orderId);
    if (existingPayment) {
      // Allow re-initiating payment if it's still pending or failed
      if (existingPayment.isPending() || existingPayment.isFailed()) {
        logger.info(`Re-initiating payment for order ${orderId}. Previous payment status: ${existingPayment.status}`);
        // Continue with payment initiation - will update existing payment
      } else if (existingPayment.isSuccess()) {
        throw ApiError.conflict('Payment already completed for this order');
      } else {
        throw ApiError.conflict('Payment already exists for this order');
      }
    }

    try {
      // Re-fetch order to ensure it's fresh and properly instantiated
      // This is important if we're re-initiating a payment
      let freshOrder = await this.orderRepository.findById(orderId);
      if (!freshOrder) {
        throw ApiError.notFound('Order not found');
      }
      
      // Ensure freshOrder is an Order entity instance
      const Order = require('../core/entities/Order');
      if (!(freshOrder instanceof Order)) {
        logger.warn('Fresh order from repository is not an Order entity instance, converting...');
        if (!freshOrder.orderItems && freshOrder.order_items) {
          freshOrder.orderItems = freshOrder.order_items;
        }
        freshOrder = new Order(freshOrder);
      }
      
      // CRITICAL: Ensure getTotalAmount method exists
      // If it doesn't, something went wrong with Order instantiation
      if (typeof freshOrder.getTotalAmount !== 'function') {
        logger.error('Order does not have getTotalAmount method - attempting to fix...', {
          orderId: freshOrder.id,
          orderType: typeof freshOrder,
          orderConstructor: freshOrder.constructor?.name,
          orderPrototype: Object.getOwnPropertyNames(Object.getPrototypeOf(freshOrder || {})),
          isOrderInstance: freshOrder instanceof Order,
          orderKeys: Object.keys(freshOrder || {})
        });
        
        // Try to recreate the Order entity
        try {
          const orderData = {
            id: freshOrder.id,
            userId: freshOrder.userId,
            subtotal: freshOrder.subtotal,
            tax: freshOrder.tax,
            total: freshOrder.total,
            totalAmount: freshOrder.totalAmount,
            status: freshOrder.status,
            createdAt: freshOrder.createdAt,
            updatedAt: freshOrder.updatedAt,
            orderItems: freshOrder.items || freshOrder.orderItems || [],
            user: freshOrder.user,
            payment: freshOrder.payment
          };
          freshOrder = new Order(orderData);
          
          // Check again
          if (typeof freshOrder.getTotalAmount !== 'function') {
            throw new Error('Failed to create Order entity with getTotalAmount method');
          }
          logger.info('Successfully recreated Order entity');
        } catch (recreateError) {
          logger.error('Failed to recreate Order entity:', recreateError);
          throw ApiError.internal(`Order entity is missing required methods: ${recreateError.message}`);
        }
      }
      
      // Create payment strategy using Factory Pattern
      const strategy = PaymentFactory.createStrategy(provider);
      const paymentContext = new PaymentContext(strategy);

      // Initiate payment with provider using the fresh order
      const paymentResult = await paymentContext.initiatePayment(freshOrder, {
        userId,
        orderId,
        ...metadata
      });

      // Create or update payment record in database
      const payment = await prisma.$transaction(async (tx) => {
        let paymentRecord;
        
        if (existingPayment) {
          // Update existing payment
          paymentRecord = await this.paymentRepository.updatePaymentStatus(
            existingPayment.id,
            PaymentStatus.PENDING,
            paymentResult.rawResponse,
            tx
          );
          
          // Update transaction ID if provided
          if (paymentResult.transactionId && paymentResult.transactionId !== existingPayment.transactionId) {
            await tx.payment.update({
              where: { id: existingPayment.id },
              data: { transactionId: paymentResult.transactionId }
            });
            paymentRecord.transactionId = paymentResult.transactionId;
          }
          
          logger.info(`Payment re-initiated: ${paymentRecord.id} for order ${orderId} with ${provider}`);
        } else {
          // Create new payment
          paymentRecord = await this.paymentRepository.createPayment(
            {
              orderId,
              userId,
              provider: provider.toUpperCase(),
              transactionId: paymentResult.transactionId,
              status: PaymentStatus.PENDING,
              rawResponse: paymentResult.rawResponse
            },
            tx
          );

          logger.info(`Payment initiated: ${paymentRecord.id} for order ${orderId} with ${provider}`);
        }
        
        return paymentRecord;
      });

      // Return payment data with provider-specific response
      return {
        payment: payment.toObject(),
        providerData: {
          transactionId: paymentResult.transactionId,
          clientSecret: paymentResult.clientSecret,
          paymentUrl: paymentResult.paymentUrl,
          status: paymentResult.status
        }
      };
    } catch (error) {
      logger.error(`Payment initiation failed for order ${orderId}:`, {
        message: error.message,
        stack: error.stack,
        code: error.code,
        meta: error.meta
      });
      // Re-throw ApiError as-is
      if (error instanceof ApiError) {
        throw error;
      }
      throw ApiError.internal(`Failed to initiate payment: ${error.message}`);
    }
  }

  /**
   * Handle successful payment
   * Updates payment status, order status, and reduces stock
   * 
   * @param {string} paymentId - Payment ID
   * @param {Object} providerData - Provider-specific payment data
   * @returns {Promise<Payment>} Updated payment entity
   */
  async handlePaymentSuccess(paymentId, providerData = {}) {
    if (!paymentId) {
      throw ApiError.badRequest('Payment ID is required');
    }

    try {
      const result = await prisma.$transaction(async (tx) => {
        // Get payment
        const payment = await this.paymentRepository.findById(paymentId, {}, tx);

        if (!payment) {
          throw ApiError.notFound('Payment not found');
        }

        // Idempotency: If already successful, return early
        if (payment.isSuccess()) {
          logger.info(`Payment ${paymentId} already marked as successful`);
          return payment;
        }

        // Validate orderId exists
        if (!payment.orderId) {
          logger.error(`Payment ${paymentId} has no orderId`);
          throw ApiError.badRequest('Payment is missing order ID');
        }

        // Update payment status
        const updatedPayment = await this.paymentRepository.updatePaymentStatus(
          paymentId,
          PaymentStatus.SUCCESS,
          providerData.rawResponse || payment.rawResponse,
          tx
        );

        // Update order status to PAID
        try {
          await this.orderRepository.updateStatus(
            payment.orderId,
            OrderStatus.PAID,
            tx
          );
          logger.info(`Payment ${paymentId} marked as successful, order ${payment.orderId} updated to PAID`);
        } catch (orderError) {
          logger.error(`Failed to update order ${payment.orderId} status to PAID:`, {
            error: orderError.message,
            stack: orderError.stack,
            orderId: payment.orderId
          });
          throw ApiError.internal(`Failed to update order status: ${orderError.message}`);
        }

        return updatedPayment;
      });

      // Reduce stock after successful payment (outside transaction for better error handling)
      try {
        await this.orderService.reduceStockAfterPayment(result.orderId);
        logger.info(`Stock reduced for order ${result.orderId} after successful payment`);
      } catch (stockError) {
        // Log error but don't fail the payment
        // Stock reduction can be retried manually if needed
        logger.error(`Failed to reduce stock for order ${result.orderId}:`, stockError);
      }

      return result;
    } catch (error) {
      logger.error(`Failed to handle payment success for ${paymentId}:`, {
        error: error.message,
        stack: error.stack,
        paymentId,
        orderId: error.orderId || 'unknown',
        errorCode: error.code,
        errorMeta: error.meta
      });
      throw error instanceof ApiError ? error : ApiError.internal(`Failed to handle payment success: ${error.message}`);
    }
  }

  /**
   * Handle failed payment
   * Updates payment status and optionally order status
   * 
   * @param {string} paymentId - Payment ID
   * @param {Object} providerData - Provider-specific payment data
   * @returns {Promise<Payment>} Updated payment entity
   */
  async handlePaymentFailure(paymentId, providerData = {}) {
    if (!paymentId) {
      throw ApiError.badRequest('Payment ID is required');
    }

    try {
      return await prisma.$transaction(async (tx) => {
        // Get payment
        const payment = await this.paymentRepository.findById(paymentId, {}, tx);

        if (!payment) {
          throw ApiError.notFound('Payment not found');
        }

        // Idempotency: If already failed, return early
        if (payment.isFailed()) {
          logger.info(`Payment ${paymentId} already marked as failed`);
          return payment;
        }

        // Update payment status
        const updatedPayment = await this.paymentRepository.updatePaymentStatus(
          paymentId,
          PaymentStatus.FAILED,
          providerData.rawResponse || payment.rawResponse,
          tx
        );

        logger.info(`Payment ${paymentId} marked as failed`);

        return updatedPayment;
      });
    } catch (error) {
      logger.error(`Failed to handle payment failure for ${paymentId}:`, error);
      throw error instanceof ApiError ? error : ApiError.internal('Failed to handle payment failure');
    }
  }

  /**
   * Verify payment status with provider
   * Queries provider to get current payment status and updates database
   * 
   * @param {string} transactionId - Provider transaction ID
   * @returns {Promise<Payment>} Updated payment entity
   */
  async verifyPaymentStatus(transactionId) {
    if (!transactionId) {
      throw ApiError.badRequest('Transaction ID is required');
    }

    try {
      // Get payment by transaction ID
      const payment = await this.paymentRepository.findByTransactionId(transactionId);

      if (!payment) {
        throw ApiError.notFound('Payment not found');
      }

      // Create strategy and verify with provider
      const strategy = PaymentFactory.createStrategy(payment.provider);
      const paymentContext = new PaymentContext(strategy);

      const verificationResult = await paymentContext.verifyPayment(transactionId);

      // Update payment status based on verification
      if (verificationResult.status === 'SUCCESS' && !payment.isSuccess()) {
        return await this.handlePaymentSuccess(payment.id, {
          rawResponse: verificationResult.rawResponse
        });
      } else if (verificationResult.status === 'FAILED' && !payment.isFailed()) {
        return await this.handlePaymentFailure(payment.id, {
          rawResponse: verificationResult.rawResponse
        });
      }

      // Update raw response even if status hasn't changed
      await this.paymentRepository.updatePaymentStatus(
        payment.id,
        payment.status,
        verificationResult.rawResponse
      );

      return payment;
    } catch (error) {
      logger.error(`Payment verification failed for transaction ${transactionId}:`, error);
      throw error instanceof ApiError ? error : ApiError.internal('Failed to verify payment status');
    }
  }

  /**
   * Get payment by ID
   * Ensures user can only access their own payments
   * 
   * @param {string} userId - User ID
   * @param {string} paymentId - Payment ID
   * @returns {Promise<Payment>} Payment entity
   */
  async getPaymentById(userId, paymentId) {
    if (!userId) {
      throw ApiError.badRequest('User ID is required');
    }

    if (!paymentId) {
      throw ApiError.badRequest('Payment ID is required');
    }

    const payment = await this.paymentRepository.findById(paymentId);

    if (!payment) {
      throw ApiError.notFound('Payment not found');
    }

    // Security: Users can only access their own payments
    if (payment.userId !== userId) {
      throw ApiError.forbidden('You can only access your own payments');
    }

    return payment;
  }

  /**
   * Get payments by transaction ID
   * Used for webhook processing
   * 
   * @param {string} transactionId - Transaction ID
   * @returns {Promise<Payment|null>} Payment entity or null
   */
  async getPaymentByTransactionId(transactionId) {
    if (!transactionId) {
      throw ApiError.badRequest('Transaction ID is required');
    }

    return await this.paymentRepository.findByTransactionId(transactionId);
  }
}

module.exports = PaymentService;



