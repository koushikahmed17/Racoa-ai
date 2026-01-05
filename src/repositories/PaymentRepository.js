const BaseRepository = require('./BaseRepository');
const { prisma } = require('../config/database');
const Payment = require('../core/entities/Payment');

/**
 * Payment Repository
 * Handles all database operations for Payment entity
 */
class PaymentRepository extends BaseRepository {
  constructor() {
    super(prisma, prisma.payment);
  }

  /**
   * Create a new payment
   * @param {Object} paymentData - Payment data
   * @param {Object} transaction - Optional Prisma transaction client
   * @returns {Promise<Payment>} Created payment entity
   */
  async createPayment(paymentData, transaction = null) {
    const client = transaction || prisma;

    const payment = await client.payment.create({
      data: {
        orderId: paymentData.orderId,
        userId: paymentData.userId,
        provider: paymentData.provider,
        transactionId: paymentData.transactionId,
        status: paymentData.status || 'PENDING',
        rawResponse: paymentData.rawResponse || null
      },
      include: {
        order: {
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

    return new Payment(payment);
  }

  /**
   * Update payment status
   * @param {string} id - Payment ID
   * @param {string} status - New status
   * @param {Object} rawResponse - Updated raw response
   * @param {Object} transaction - Optional Prisma transaction client
   * @returns {Promise<Payment>} Updated payment entity
   */
  async updatePaymentStatus(id, status, rawResponse = null, transaction = null) {
    const client = transaction || prisma;

    const updateData = { status };
    if (rawResponse !== null) {
      updateData.rawResponse = rawResponse;
    }

    const payment = await client.payment.update({
      where: { id },
      data: updateData,
      include: {
        order: {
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

    return new Payment(payment);
  }

  /**
   * Find payment by transaction ID
   * @param {string} transactionId - Transaction ID
   * @param {Object} options - Query options
   * @returns {Promise<Payment|null>} Payment entity or null
   */
  async findByTransactionId(transactionId, options = {}) {
    const payment = await this.findOne(
      { transactionId },
      {
        include: {
          order: {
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
        },
        ...options
      }
    );

    if (!payment) {
      return null;
    }

    return new Payment(payment);
  }

  /**
   * Find payment by order ID
   * @param {string} orderId - Order ID
   * @param {Object} options - Query options
   * @returns {Promise<Payment|null>} Payment entity or null
   */
  async findByOrderId(orderId, options = {}) {
    const payment = await this.findOne(
      { orderId },
      {
        include: {
          order: {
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
        },
        ...options
      }
    );

    if (!payment) {
      return null;
    }

    return new Payment(payment);
  }

  /**
   * Find payment by ID
   * @param {string} id - Payment ID
   * @param {Object} options - Query options
   * @param {Object} transaction - Optional Prisma transaction client
   * @returns {Promise<Payment|null>} Payment entity or null
   */
  async findById(id, options = {}, transaction = null) {
    const client = transaction || prisma;

    const payment = await client.payment.findUnique({
      where: { id },
      include: {
        order: {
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
      },
      ...options
    });

    if (!payment) {
      return null;
    }

    return new Payment(payment);
  }

  /**
   * Find payments by user ID
   * @param {string} userId - User ID
   * @param {Object} options - Query options (skip, take, orderBy)
   * @returns {Promise<Array<Payment>>} Array of payment entities
   */
  async findByUserId(userId, options = {}) {
    const {
      page = 1,
      limit = 20,
      orderBy = { createdAt: 'desc' },
      ...restOptions
    } = options;

    const skip = (page - 1) * limit;

    const payments = await this.findAll({
      where: { userId },
      include: {
        order: {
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
            }
          }
        }
      },
      skip,
      take: limit,
      orderBy,
      ...restOptions
    });

    return payments.map(payment => new Payment(payment));
  }
}

module.exports = PaymentRepository;


const Payment = require('../core/entities/Payment');

/**
 * Payment Repository
 * Handles all database operations for Payment entity
 */
class PaymentRepository extends BaseRepository {
  constructor() {
    super(prisma, prisma.payment);
  }

  /**
   * Create a new payment
   * @param {Object} paymentData - Payment data
   * @param {Object} transaction - Optional Prisma transaction client
   * @returns {Promise<Payment>} Created payment entity
   */
  async createPayment(paymentData, transaction = null) {
    const client = transaction || prisma;

    const payment = await client.payment.create({
      data: {
        orderId: paymentData.orderId,
        userId: paymentData.userId,
        provider: paymentData.provider,
        transactionId: paymentData.transactionId,
        status: paymentData.status || 'PENDING',
        rawResponse: paymentData.rawResponse || null
      },
      include: {
        order: {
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

    return new Payment(payment);
  }

  /**
   * Update payment status
   * @param {string} id - Payment ID
   * @param {string} status - New status
   * @param {Object} rawResponse - Updated raw response
   * @param {Object} transaction - Optional Prisma transaction client
   * @returns {Promise<Payment>} Updated payment entity
   */
  async updatePaymentStatus(id, status, rawResponse = null, transaction = null) {
    const client = transaction || prisma;

    const updateData = { status };
    if (rawResponse !== null) {
      updateData.rawResponse = rawResponse;
    }

    const payment = await client.payment.update({
      where: { id },
      data: updateData,
      include: {
        order: {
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

    return new Payment(payment);
  }

  /**
   * Find payment by transaction ID
   * @param {string} transactionId - Transaction ID
   * @param {Object} options - Query options
   * @returns {Promise<Payment|null>} Payment entity or null
   */
  async findByTransactionId(transactionId, options = {}) {
    const payment = await this.findOne(
      { transactionId },
      {
        include: {
          order: {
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
        },
        ...options
      }
    );

    if (!payment) {
      return null;
    }

    return new Payment(payment);
  }

  /**
   * Find payment by order ID
   * @param {string} orderId - Order ID
   * @param {Object} options - Query options
   * @returns {Promise<Payment|null>} Payment entity or null
   */
  async findByOrderId(orderId, options = {}) {
    const payment = await this.findOne(
      { orderId },
      {
        include: {
          order: {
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
        },
        ...options
      }
    );

    if (!payment) {
      return null;
    }

    return new Payment(payment);
  }

  /**
   * Find payment by ID
   * @param {string} id - Payment ID
   * @param {Object} options - Query options
   * @param {Object} transaction - Optional Prisma transaction client
   * @returns {Promise<Payment|null>} Payment entity or null
   */
  async findById(id, options = {}, transaction = null) {
    const client = transaction || prisma;

    const payment = await client.payment.findUnique({
      where: { id },
      include: {
        order: {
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
      },
      ...options
    });

    if (!payment) {
      return null;
    }

    return new Payment(payment);
  }

  /**
   * Find payments by user ID
   * @param {string} userId - User ID
   * @param {Object} options - Query options (skip, take, orderBy)
   * @returns {Promise<Array<Payment>>} Array of payment entities
   */
  async findByUserId(userId, options = {}) {
    const {
      page = 1,
      limit = 20,
      orderBy = { createdAt: 'desc' },
      ...restOptions
    } = options;

    const skip = (page - 1) * limit;

    const payments = await this.findAll({
      where: { userId },
      include: {
        order: {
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
            }
          }
        }
      },
      skip,
      take: limit,
      orderBy,
      ...restOptions
    });

    return payments.map(payment => new Payment(payment));
  }
}

module.exports = PaymentRepository;

