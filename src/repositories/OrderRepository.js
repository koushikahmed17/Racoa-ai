const BaseRepository = require('./BaseRepository');
const { prisma } = require('../config/database');
const Order = require('../core/entities/Order');
const OrderStatus = require('../constants/orderStatus');

/**
 * Order Repository
 * Handles all database operations for Order entity
 */
class OrderRepository extends BaseRepository {
  constructor() {
    super(prisma, prisma.order);
  }

  /**
   * Create order with items in a single transaction
   * Ensures atomicity of order and order items creation
   * 
   * @param {Object} orderData - Order data
   * @param {string} orderData.userId - User ID
   * @param {number} orderData.totalAmount - Total amount
   * @param {string} orderData.status - Order status
   * @param {Array<Object>} orderData.items - Array of order items
   * @param {Object} transaction - Optional Prisma transaction client
   * @returns {Promise<Order>} Created order entity with items
   */
  async createOrderWithItems(orderData, transaction = null) {
    const client = transaction || prisma;

    const { items, ...orderFields } = orderData;

    // Create order with items in a single transaction
    const createdOrder = await client.order.create({
      data: {
        ...orderFields,
        orderItems: {
          create: items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.subtotal
          }))
        }
      },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true
              }
            }
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return new Order(createdOrder);
  }

  /**
   * Find order by ID
   * @param {string} id - Order ID
   * @param {Object} options - Query options
   * @returns {Promise<Order|null>} Order entity or null
   */
  async findById(id, options = {}) {
    const order = await super.findById(id, {
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true
              }
            }
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        payment: {
          select: {
            id: true,
            status: true,
            provider: true,
            transactionId: true
          }
        }
      },
      ...options
    });

    if (!order) {
      return null;
    }

    return new Order(order);
  }

  /**
   * Find orders by user ID
   * @param {string} userId - User ID
   * @param {Object} options - Query options (skip, take, orderBy)
   * @returns {Promise<Array<Order>>} Array of order entities
   */
  async findByUserId(userId, options = {}) {
    const {
      page = 1,
      limit = 20,
      orderBy = { createdAt: 'desc' },
      ...restOptions
    } = options;

    const skip = (page - 1) * limit;

    const orders = await this.findAll({
      where: { userId },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true
              }
            }
          }
        },
        payment: {
          select: {
            id: true,
            status: true,
            provider: true,
            transactionId: true
          }
        }
      },
      skip,
      take: limit,
      orderBy,
      ...restOptions
    });

    return orders.map(order => new Order(order));
  }

  /**
   * Update order status
   * @param {string} id - Order ID
   * @param {string} status - New status
   * @param {Object} transaction - Optional Prisma transaction client
   * @returns {Promise<Order>} Updated order entity
   */
  async updateStatus(id, status, transaction = null) {
    const client = transaction || prisma;

    const order = await client.order.update({
      where: { id },
      data: { status },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true
              }
            }
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return new Order(order);
  }

  /**
   * Count orders by user ID
   * @param {string} userId - User ID
   * @returns {Promise<number>} Count of orders
   */
  async countByUserId(userId) {
    return await this.count({ userId });
  }
}

module.exports = OrderRepository;




const Order = require('../core/entities/Order');
const OrderStatus = require('../constants/orderStatus');

/**
 * Order Repository
 * Handles all database operations for Order entity
 */
class OrderRepository extends BaseRepository {
  constructor() {
    super(prisma, prisma.order);
  }

  /**
   * Create order with items in a single transaction
   * Ensures atomicity of order and order items creation
   * 
   * @param {Object} orderData - Order data
   * @param {string} orderData.userId - User ID
   * @param {number} orderData.totalAmount - Total amount
   * @param {string} orderData.status - Order status
   * @param {Array<Object>} orderData.items - Array of order items
   * @param {Object} transaction - Optional Prisma transaction client
   * @returns {Promise<Order>} Created order entity with items
   */
  async createOrderWithItems(orderData, transaction = null) {
    const client = transaction || prisma;

    const { items, ...orderFields } = orderData;

    // Create order with items in a single transaction
    const createdOrder = await client.order.create({
      data: {
        ...orderFields,
        orderItems: {
          create: items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.subtotal
          }))
        }
      },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true
              }
            }
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return new Order(createdOrder);
  }

  /**
   * Find order by ID
   * @param {string} id - Order ID
   * @param {Object} options - Query options
   * @returns {Promise<Order|null>} Order entity or null
   */
  async findById(id, options = {}) {
    const order = await super.findById(id, {
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true
              }
            }
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        payment: {
          select: {
            id: true,
            status: true,
            provider: true,
            transactionId: true
          }
        }
      },
      ...options
    });

    if (!order) {
      return null;
    }

    return new Order(order);
  }

  /**
   * Find orders by user ID
   * @param {string} userId - User ID
   * @param {Object} options - Query options (skip, take, orderBy)
   * @returns {Promise<Array<Order>>} Array of order entities
   */
  async findByUserId(userId, options = {}) {
    const {
      page = 1,
      limit = 20,
      orderBy = { createdAt: 'desc' },
      ...restOptions
    } = options;

    const skip = (page - 1) * limit;

    const orders = await this.findAll({
      where: { userId },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true
              }
            }
          }
        },
        payment: {
          select: {
            id: true,
            status: true,
            provider: true,
            transactionId: true
          }
        }
      },
      skip,
      take: limit,
      orderBy,
      ...restOptions
    });

    return orders.map(order => new Order(order));
  }

  /**
   * Update order status
   * @param {string} id - Order ID
   * @param {string} status - New status
   * @param {Object} transaction - Optional Prisma transaction client
   * @returns {Promise<Order>} Updated order entity
   */
  async updateStatus(id, status, transaction = null) {
    const client = transaction || prisma;

    const order = await client.order.update({
      where: { id },
      data: { status },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true
              }
            }
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return new Order(order);
  }

  /**
   * Count orders by user ID
   * @param {string} userId - User ID
   * @returns {Promise<number>} Count of orders
   */
  async countByUserId(userId) {
    return await this.count({ userId });
  }
}

module.exports = OrderRepository;



