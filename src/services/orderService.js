const OrderRepository = require('../repositories/OrderRepository');
const OrderItemRepository = require('../repositories/OrderItemRepository');
const ProductRepository = require('../repositories/ProductRepository');
const OrderCalculator = require('../algorithms/calculation/OrderCalculator');
const StockReducer = require('../algorithms/stockManagement/StockReducer');
const Order = require('../core/entities/Order');
const OrderItem = require('../core/entities/OrderItem');
const OrderStatus = require('../constants/orderStatus');
const ApiError = require('../utils/apiError');
const { prisma } = require('../config/database');
const logger = require('../utils/logger');

/**
 * OrderService
 * Handles order business logic
 * Integrates calculation algorithms and stock management
 */
class OrderService {
  constructor() {
    this.orderRepository = new OrderRepository();
    this.orderItemRepository = new OrderItemRepository();
    this.productRepository = new ProductRepository();
  }

  /**
   * Create a new order
   * - Validates products exist and are available
   * - Calculates totals using OrderCalculator
   * - Creates order and items in a transaction
   * - Does NOT reduce stock (stock reduction happens after payment)
   * 
   * @param {string} userId - User ID
   * @param {Array<Object>} items - Array of {productId, quantity}
   * @returns {Promise<Order>} Created order entity
   */
  async createOrder(userId, items) {
    // Validate input
    if (!userId) {
      throw ApiError.badRequest('User ID is required');
    }

    if (!Array.isArray(items) || items.length === 0) {
      throw ApiError.badRequest('Order must have at least one item');
    }

    // Fetch all products to validate and get prices
    const productIds = items.map(item => item.productId);
    const ProductStatus = require('../constants/productStatus');
    const Product = require('../core/entities/Product');
    const productsData = await this.productRepository.findAll({
      where: {
        id: { in: productIds },
        status: ProductStatus.ACTIVE
      }
    });

    if (productsData.length !== productIds.length) {
      throw ApiError.notFound('One or more products not found or inactive');
    }

    // Convert to Product entities
    const products = productsData.map(productData => new Product(productData));

    // Create a map for quick lookup
    const productMap = new Map(products.map(p => [p.id, p]));

    // Prepare order items with prices from database (not from client)
    const orderItems = [];
    const stockValidationData = [];

    for (const item of items) {
      const product = productMap.get(item.productId);

      if (!product) {
        throw ApiError.notFound(`Product ${item.productId} not found`);
      }

      const quantity = parseInt(item.quantity);
      if (!Number.isInteger(quantity) || quantity <= 0) {
        throw ApiError.badRequest(`Invalid quantity for product ${product.id}`);
      }

      // Check stock availability (but don't reduce yet)
      if (!product.hasAvailableStock(quantity)) {
        throw ApiError.badRequest(
          `Insufficient stock for product ${product.name}. Available: ${product.stock}, Requested: ${quantity}`
        );
      }

      // Get price from database, not from client
      const price = product.getPrice();

      // Calculate subtotal using OrderCalculator
      const subtotal = OrderCalculator.calculateSubtotal(price, quantity);

      orderItems.push({
        productId: product.id,
        quantity,
        price: price.toString(), // Convert to string for Prisma Decimal
        subtotal: subtotal.toString() // Convert to string for Prisma Decimal
      });

      // Prepare data for stock validation
      stockValidationData.push({
        productId: product.id,
        name: product.name,
        stock: product.stock,
        quantity
      });
    }

    // Validate stock availability using StockReducer
    const stockValidation = StockReducer.validateStockAvailability(stockValidationData);
    if (!stockValidation.isValid) {
      throw ApiError.badRequest(`Stock validation failed: ${stockValidation.errors.join(', ')}`);
    }

    // Calculate totals using OrderCalculator
    // Convert price back to number for calculation
    const subtotal = OrderCalculator.calculateTotal(
      orderItems.map(item => ({ price: parseFloat(item.price), quantity: item.quantity }))
    );
    
    // For now, tax is 0 (can be added later)
    const tax = 0;
    const total = subtotal + tax;

    // Create order with items in a transaction
    try {
      const order = await prisma.$transaction(async (tx) => {
        // Create order with items
        const createdOrder = await this.orderRepository.createOrderWithItems(
          {
            userId,
            subtotal: subtotal.toString(), // Convert to string for Prisma Decimal
            tax: tax.toString(),
            total: total.toString(),
            status: OrderStatus.PENDING,
            items: orderItems
          },
          tx
        );

        logger.info(`Order created: ${createdOrder.id} for user ${userId}`);
        return createdOrder;
      });

      return order;
    } catch (error) {
      logger.error(`Error creating order for user ${userId}:`, error);
      logger.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      // Re-throw ApiError as-is, wrap others
      if (error instanceof ApiError) {
        throw error;
      }
      throw ApiError.internal(`Failed to create order: ${error.message}`);
    }
  }

  /**
   * Get orders for a user
   * @param {string} userId - User ID
   * @param {Object} options - Query options (page, limit)
   * @returns {Promise<Object>} Orders with pagination
   */
  async getMyOrders(userId, options = {}) {
    if (!userId) {
      throw ApiError.badRequest('User ID is required');
    }

    const { page = 1, limit = 20 } = options;

    const orders = await this.orderRepository.findByUserId(userId, {
      page: parseInt(page),
      limit: parseInt(limit)
    });

    const total = await this.orderRepository.countByUserId(userId);

    return {
      orders,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get order details by ID
   * Ensures user can only access their own orders
   * 
   * @param {string} userId - User ID
   * @param {string} orderId - Order ID
   * @returns {Promise<Order>} Order entity
   */
  async getOrderDetails(userId, orderId) {
    if (!userId) {
      throw ApiError.badRequest('User ID is required');
    }

    if (!orderId) {
      throw ApiError.badRequest('Order ID is required');
    }

    const order = await this.orderRepository.findById(orderId);

    if (!order) {
      throw ApiError.notFound('Order not found');
    }

    // Security: Users can only access their own orders
    if (order.userId !== userId) {
      throw ApiError.forbidden('You can only access your own orders');
    }

    return order;
  }

  /**
   * Cancel an order
   * Only pending orders can be canceled
   * 
   * @param {string} userId - User ID
   * @param {string} orderId - Order ID
   * @returns {Promise<Order>} Updated order entity
   */
  async cancelOrder(userId, orderId) {
    if (!userId) {
      throw ApiError.badRequest('User ID is required');
    }

    if (!orderId) {
      throw ApiError.badRequest('Order ID is required');
    }

    const order = await this.orderRepository.findById(orderId);

    if (!order) {
      throw ApiError.notFound('Order not found');
    }

    // Security: Users can only cancel their own orders
    if (order.userId !== userId) {
      throw ApiError.forbidden('You can only cancel your own orders');
    }

    // Business rule: Cannot cancel paid orders
    if (order.isPaid()) {
      throw ApiError.badRequest('Cannot cancel a paid order');
    }

    // Business rule: Only pending orders can be canceled
    if (!order.canBeCanceled()) {
      throw ApiError.badRequest('Only pending orders can be canceled');
    }

    // Update order status
    const updatedOrder = await this.orderRepository.updateStatus(
      orderId,
      OrderStatus.CANCELED
    );

    logger.info(`Order canceled: ${orderId} by user ${userId}`);

    return updatedOrder;
  }

  /**
   * Reduce stock after successful payment
   * This method should be called after payment is confirmed
   * Uses StockReducer algorithm and Prisma transaction
   * 
   * @param {string} orderId - Order ID
   * @returns {Promise<void>}
   */
  async reduceStockAfterPayment(orderId) {
    if (!orderId) {
      throw ApiError.badRequest('Order ID is required');
    }

    // Get order with items and products
    const order = await this.orderRepository.findById(orderId, {
      include: {
        orderItems: {
          include: {
            product: true
          }
        }
      }
    });

    if (!order) {
      throw ApiError.notFound('Order not found');
    }

    // Prepare stock reduction data
    const stockReductionData = order.items.map(item => ({
      productId: item.productId,
      name: item.product?.name || 'Unknown',
      stock: item.product?.stock || 0,
      quantity: item.quantity
    }));

    // Validate stock availability
    const validation = StockReducer.validateStockAvailability(stockReductionData);
    if (!validation.isValid) {
      throw ApiError.badRequest(`Stock reduction failed: ${validation.errors.join(', ')}`);
    }

    // Prepare stock reduction operations
    const stockReductions = StockReducer.prepareStockReduction(stockReductionData);

    // Execute stock reduction in a transaction
    try {
      await prisma.$transaction(async (tx) => {
        // Update stock for each product
        for (const reduction of stockReductions) {
          await tx.product.update({
            where: { id: reduction.productId },
            data: {
              stock: reduction.newStock
            }
          });
        }

        logger.info(`Stock reduced for order ${orderId}`);
      });
    } catch (error) {
      logger.error(`Error reducing stock for order ${orderId}:`, error);
      throw ApiError.internal('Failed to reduce stock');
    }
  }
}

module.exports = OrderService;


const ProductRepository = require('../repositories/ProductRepository');
const OrderCalculator = require('../algorithms/calculation/OrderCalculator');
const StockReducer = require('../algorithms/stockManagement/StockReducer');
const Order = require('../core/entities/Order');
const OrderItem = require('../core/entities/OrderItem');
const OrderStatus = require('../constants/orderStatus');
const ApiError = require('../utils/apiError');
const { prisma } = require('../config/database');
const logger = require('../utils/logger');

/**
 * OrderService
 * Handles order business logic
 * Integrates calculation algorithms and stock management
 */
class OrderService {
  constructor() {
    this.orderRepository = new OrderRepository();
    this.orderItemRepository = new OrderItemRepository();
    this.productRepository = new ProductRepository();
  }

  /**
   * Create a new order
   * - Validates products exist and are available
   * - Calculates totals using OrderCalculator
   * - Creates order and items in a transaction
   * - Does NOT reduce stock (stock reduction happens after payment)
   * 
   * @param {string} userId - User ID
   * @param {Array<Object>} items - Array of {productId, quantity}
   * @returns {Promise<Order>} Created order entity
   */
  async createOrder(userId, items) {
    // Validate input
    if (!userId) {
      throw ApiError.badRequest('User ID is required');
    }

    if (!Array.isArray(items) || items.length === 0) {
      throw ApiError.badRequest('Order must have at least one item');
    }

    // Fetch all products to validate and get prices
    const productIds = items.map(item => item.productId);
    const ProductStatus = require('../constants/productStatus');
    const Product = require('../core/entities/Product');
    const productsData = await this.productRepository.findAll({
      where: {
        id: { in: productIds },
        status: ProductStatus.ACTIVE
      }
    });

    if (productsData.length !== productIds.length) {
      throw ApiError.notFound('One or more products not found or inactive');
    }

    // Convert to Product entities
    const products = productsData.map(productData => new Product(productData));

    // Create a map for quick lookup
    const productMap = new Map(products.map(p => [p.id, p]));

    // Prepare order items with prices from database (not from client)
    const orderItems = [];
    const stockValidationData = [];

    for (const item of items) {
      const product = productMap.get(item.productId);

      if (!product) {
        throw ApiError.notFound(`Product ${item.productId} not found`);
      }

      const quantity = parseInt(item.quantity);
      if (!Number.isInteger(quantity) || quantity <= 0) {
        throw ApiError.badRequest(`Invalid quantity for product ${product.id}`);
      }

      // Check stock availability (but don't reduce yet)
      if (!product.hasAvailableStock(quantity)) {
        throw ApiError.badRequest(
          `Insufficient stock for product ${product.name}. Available: ${product.stock}, Requested: ${quantity}`
        );
      }

      // Get price from database, not from client
      const price = product.getPrice();

      // Calculate subtotal using OrderCalculator
      const subtotal = OrderCalculator.calculateSubtotal(price, quantity);

      orderItems.push({
        productId: product.id,
        quantity,
        price: price.toString(), // Convert to string for Prisma Decimal
        subtotal: subtotal.toString() // Convert to string for Prisma Decimal
      });

      // Prepare data for stock validation
      stockValidationData.push({
        productId: product.id,
        name: product.name,
        stock: product.stock,
        quantity
      });
    }

    // Validate stock availability using StockReducer
    const stockValidation = StockReducer.validateStockAvailability(stockValidationData);
    if (!stockValidation.isValid) {
      throw ApiError.badRequest(`Stock validation failed: ${stockValidation.errors.join(', ')}`);
    }

    // Calculate totals using OrderCalculator
    // Convert price back to number for calculation
    const subtotal = OrderCalculator.calculateTotal(
      orderItems.map(item => ({ price: parseFloat(item.price), quantity: item.quantity }))
    );
    
    // For now, tax is 0 (can be added later)
    const tax = 0;
    const total = subtotal + tax;

    // Create order with items in a transaction
    try {
      const order = await prisma.$transaction(async (tx) => {
        // Create order with items
        const createdOrder = await this.orderRepository.createOrderWithItems(
          {
            userId,
            subtotal: subtotal.toString(), // Convert to string for Prisma Decimal
            tax: tax.toString(),
            total: total.toString(),
            status: OrderStatus.PENDING,
            items: orderItems
          },
          tx
        );

        logger.info(`Order created: ${createdOrder.id} for user ${userId}`);
        return createdOrder;
      });

      return order;
    } catch (error) {
      logger.error(`Error creating order for user ${userId}:`, error);
      logger.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      // Re-throw ApiError as-is, wrap others
      if (error instanceof ApiError) {
        throw error;
      }
      throw ApiError.internal(`Failed to create order: ${error.message}`);
    }
  }

  /**
   * Get orders for a user
   * @param {string} userId - User ID
   * @param {Object} options - Query options (page, limit)
   * @returns {Promise<Object>} Orders with pagination
   */
  async getMyOrders(userId, options = {}) {
    if (!userId) {
      throw ApiError.badRequest('User ID is required');
    }

    const { page = 1, limit = 20 } = options;

    const orders = await this.orderRepository.findByUserId(userId, {
      page: parseInt(page),
      limit: parseInt(limit)
    });

    const total = await this.orderRepository.countByUserId(userId);

    return {
      orders,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get order details by ID
   * Ensures user can only access their own orders
   * 
   * @param {string} userId - User ID
   * @param {string} orderId - Order ID
   * @returns {Promise<Order>} Order entity
   */
  async getOrderDetails(userId, orderId) {
    if (!userId) {
      throw ApiError.badRequest('User ID is required');
    }

    if (!orderId) {
      throw ApiError.badRequest('Order ID is required');
    }

    const order = await this.orderRepository.findById(orderId);

    if (!order) {
      throw ApiError.notFound('Order not found');
    }

    // Security: Users can only access their own orders
    if (order.userId !== userId) {
      throw ApiError.forbidden('You can only access your own orders');
    }

    return order;
  }

  /**
   * Cancel an order
   * Only pending orders can be canceled
   * 
   * @param {string} userId - User ID
   * @param {string} orderId - Order ID
   * @returns {Promise<Order>} Updated order entity
   */
  async cancelOrder(userId, orderId) {
    if (!userId) {
      throw ApiError.badRequest('User ID is required');
    }

    if (!orderId) {
      throw ApiError.badRequest('Order ID is required');
    }

    const order = await this.orderRepository.findById(orderId);

    if (!order) {
      throw ApiError.notFound('Order not found');
    }

    // Security: Users can only cancel their own orders
    if (order.userId !== userId) {
      throw ApiError.forbidden('You can only cancel your own orders');
    }

    // Business rule: Cannot cancel paid orders
    if (order.isPaid()) {
      throw ApiError.badRequest('Cannot cancel a paid order');
    }

    // Business rule: Only pending orders can be canceled
    if (!order.canBeCanceled()) {
      throw ApiError.badRequest('Only pending orders can be canceled');
    }

    // Update order status
    const updatedOrder = await this.orderRepository.updateStatus(
      orderId,
      OrderStatus.CANCELED
    );

    logger.info(`Order canceled: ${orderId} by user ${userId}`);

    return updatedOrder;
  }

  /**
   * Reduce stock after successful payment
   * This method should be called after payment is confirmed
   * Uses StockReducer algorithm and Prisma transaction
   * 
   * @param {string} orderId - Order ID
   * @returns {Promise<void>}
   */
  async reduceStockAfterPayment(orderId) {
    if (!orderId) {
      throw ApiError.badRequest('Order ID is required');
    }

    // Get order with items and products
    const order = await this.orderRepository.findById(orderId, {
      include: {
        orderItems: {
          include: {
            product: true
          }
        }
      }
    });

    if (!order) {
      throw ApiError.notFound('Order not found');
    }

    // Prepare stock reduction data
    const stockReductionData = order.items.map(item => ({
      productId: item.productId,
      name: item.product?.name || 'Unknown',
      stock: item.product?.stock || 0,
      quantity: item.quantity
    }));

    // Validate stock availability
    const validation = StockReducer.validateStockAvailability(stockReductionData);
    if (!validation.isValid) {
      throw ApiError.badRequest(`Stock reduction failed: ${validation.errors.join(', ')}`);
    }

    // Prepare stock reduction operations
    const stockReductions = StockReducer.prepareStockReduction(stockReductionData);

    // Execute stock reduction in a transaction
    try {
      await prisma.$transaction(async (tx) => {
        // Update stock for each product
        for (const reduction of stockReductions) {
          await tx.product.update({
            where: { id: reduction.productId },
            data: {
              stock: reduction.newStock
            }
          });
        }

        logger.info(`Stock reduced for order ${orderId}`);
      });
    } catch (error) {
      logger.error(`Error reducing stock for order ${orderId}:`, error);
      throw ApiError.internal('Failed to reduce stock');
    }
  }
}

module.exports = OrderService;

