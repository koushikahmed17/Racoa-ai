const BaseRepository = require('./BaseRepository');
const { prisma } = require('../config/database');
const OrderItem = require('../core/entities/OrderItem');

/**
 * OrderItem Repository
 * Handles all database operations for OrderItem entity
 */
class OrderItemRepository extends BaseRepository {
  constructor() {
    super(prisma, prisma.orderItem);
  }

  /**
   * Create multiple order items in bulk
   * Used for efficient insertion of all items in an order
   * 
   * @param {Array<Object>} itemsData - Array of order item data
   * @param {Object} transaction - Optional Prisma transaction client
   * @returns {Promise<Array<OrderItem>>} Array of created order item entities
   */
  async bulkCreate(itemsData, transaction = null) {
    const client = transaction || prisma;

    // Create all items
    const createdItems = await client.orderItem.createMany({
      data: itemsData,
      skipDuplicates: true
    });

    // Fetch the created items with product information
    const orderIds = [...new Set(itemsData.map(item => item.orderId))];
    const items = await client.orderItem.findMany({
      where: {
        orderId: {
          in: orderIds
        }
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    return items.map(item => new OrderItem(item));
  }

  /**
   * Find order items by order ID
   * @param {string} orderId - Order ID
   * @param {Object} options - Query options
   * @returns {Promise<Array<OrderItem>>} Array of order item entities
   */
  async findByOrderId(orderId, options = {}) {
    const items = await this.findAll({
      where: { orderId },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            price: true
          }
        }
      },
      ...options
    });

    return items.map(item => new OrderItem(item));
  }

  /**
   * Find order item by ID
   * @param {string} id - Order item ID
   * @param {Object} options - Query options
   * @returns {Promise<OrderItem|null>} Order item entity or null
   */
  async findById(id, options = {}) {
    const item = await super.findById(id, {
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true
          }
        }
      },
      ...options
    });

    if (!item) {
      return null;
    }

    return new OrderItem(item);
  }
}

module.exports = OrderItemRepository;



const { prisma } = require('../config/database');
const OrderItem = require('../core/entities/OrderItem');

/**
 * OrderItem Repository
 * Handles all database operations for OrderItem entity
 */
class OrderItemRepository extends BaseRepository {
  constructor() {
    super(prisma, prisma.orderItem);
  }

  /**
   * Create multiple order items in bulk
   * Used for efficient insertion of all items in an order
   * 
   * @param {Array<Object>} itemsData - Array of order item data
   * @param {Object} transaction - Optional Prisma transaction client
   * @returns {Promise<Array<OrderItem>>} Array of created order item entities
   */
  async bulkCreate(itemsData, transaction = null) {
    const client = transaction || prisma;

    // Create all items
    const createdItems = await client.orderItem.createMany({
      data: itemsData,
      skipDuplicates: true
    });

    // Fetch the created items with product information
    const orderIds = [...new Set(itemsData.map(item => item.orderId))];
    const items = await client.orderItem.findMany({
      where: {
        orderId: {
          in: orderIds
        }
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    return items.map(item => new OrderItem(item));
  }

  /**
   * Find order items by order ID
   * @param {string} orderId - Order ID
   * @param {Object} options - Query options
   * @returns {Promise<Array<OrderItem>>} Array of order item entities
   */
  async findByOrderId(orderId, options = {}) {
    const items = await this.findAll({
      where: { orderId },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            price: true
          }
        }
      },
      ...options
    });

    return items.map(item => new OrderItem(item));
  }

  /**
   * Find order item by ID
   * @param {string} id - Order item ID
   * @param {Object} options - Query options
   * @returns {Promise<OrderItem|null>} Order item entity or null
   */
  async findById(id, options = {}) {
    const item = await super.findById(id, {
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true
          }
        }
      },
      ...options
    });

    if (!item) {
      return null;
    }

    return new OrderItem(item);
  }
}

module.exports = OrderItemRepository;




