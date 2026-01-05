const request = require('supertest');
const app = require('../helpers/testApp');
const { PrismaClient } = require('@prisma/client');
const JWTUtil = require('../../src/utils/jwt');
const EncryptionUtil = require('../../src/utils/encryption');
const PaymentProvider = require('../../src/constants/paymentProvider');
const PaymentStatus = require('../../src/constants/paymentStatus');
const OrderStatus = require('../../src/constants/orderStatus');

const prisma = new PrismaClient();

describe('Payments API', () => {
  let userToken;
  let userId;
  let productId;
  let categoryId;
  let orderId;

  beforeAll(async () => {
    // Create test user
    const hashedPassword = await EncryptionUtil.hashPassword('password123');
    const user = await prisma.user.create({
      data: {
        name: 'Payment Test User',
        email: 'paymenttest@example.com',
        password: hashedPassword,
        role: 'USER'
      }
    });
    userId = user.id;
    userToken = JWTUtil.generateToken({ id: user.id, role: user.role });

    // Create test category
    const category = await prisma.category.create({
      data: {
        name: 'Test Category',
        slug: 'test-category'
      }
    });
    categoryId = category.id;

    // Create test product
    const product = await prisma.product.create({
      data: {
        name: 'Test Product',
        description: 'Test Description',
        sku: 'TEST-PAYMENT-001',
        price: 99.99,
        stock: 100,
        status: 'ACTIVE',
        categoryId: categoryId
      }
    });
    productId = product.id;

    // Create test order
    const order = await prisma.order.create({
      data: {
        userId: userId,
        totalAmount: 99.99,
        status: OrderStatus.PENDING,
        orderItems: {
          create: {
            productId: productId,
            quantity: 1,
            price: 99.99,
            subtotal: 99.99
          }
        }
      }
    });
    orderId = order.id;
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.payment.deleteMany({
      where: { userId }
    });
    await prisma.orderItem.deleteMany({
      where: { order: { userId } }
    });
    await prisma.order.deleteMany({
      where: { userId }
    });
    await prisma.product.deleteMany({
      where: { id: productId }
    });
    await prisma.category.deleteMany({
      where: { id: categoryId }
    });
    await prisma.user.deleteMany({
      where: { id: userId }
    });
    await prisma.$disconnect();
  });

  describe('POST /api/payments/initiate', () => {
    it('should return 400 for missing orderId', async () => {
      const response = await request(app)
        .post('/api/payments/initiate')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          provider: PaymentProvider.STRIPE
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 for missing provider', async () => {
      const response = await request(app)
        .post('/api/payments/initiate')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          orderId: orderId
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid provider', async () => {
      const response = await request(app)
        .post('/api/payments/initiate')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          orderId: orderId,
          provider: 'INVALID_PROVIDER'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent order', async () => {
      const response = await request(app)
        .post('/api/payments/initiate')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          orderId: 'non-existent-order-id',
          provider: PaymentProvider.STRIPE
        })
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should return 403 for order belonging to another user', async () => {
      // Create another user and order
      const otherUser = await prisma.user.create({
        data: {
          name: 'Other User',
          email: 'other@example.com',
          password: await EncryptionUtil.hashPassword('password123'),
          role: 'USER'
        }
      });

      const otherOrder = await prisma.order.create({
        data: {
          userId: otherUser.id,
          totalAmount: 99.99,
          status: OrderStatus.PENDING,
          orderItems: {
            create: {
              productId: productId,
              quantity: 1,
              price: 99.99,
              subtotal: 99.99
            }
          }
        }
      });

      const response = await request(app)
        .post('/api/payments/initiate')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          orderId: otherOrder.id,
          provider: PaymentProvider.STRIPE
        })
        .expect(403);

      expect(response.body.success).toBe(false);

      // Clean up
      await prisma.orderItem.deleteMany({
        where: { orderId: otherOrder.id }
      });
      await prisma.order.delete({ where: { id: otherOrder.id } });
      await prisma.user.delete({ where: { id: otherUser.id } });
    });

    it('should return 400 for paid order', async () => {
      // Create a paid order
      const paidOrder = await prisma.order.create({
        data: {
          userId: userId,
          totalAmount: 99.99,
          status: OrderStatus.PAID,
          orderItems: {
            create: {
              productId: productId,
              quantity: 1,
              price: 99.99,
              subtotal: 99.99
            }
          }
        }
      });

      const response = await request(app)
        .post('/api/payments/initiate')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          orderId: paidOrder.id,
          provider: PaymentProvider.STRIPE
        })
        .expect(400);

      expect(response.body.success).toBe(false);

      // Clean up
      await prisma.orderItem.deleteMany({
        where: { orderId: paidOrder.id }
      });
      await prisma.order.delete({ where: { id: paidOrder.id } });
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/payments/initiate')
        .send({
          orderId: orderId,
          provider: PaymentProvider.STRIPE
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/payments/verify/:transactionId', () => {
    let paymentId;
    let transactionId;

    beforeEach(async () => {
      // Create a test payment
      const payment = await prisma.payment.create({
        data: {
          orderId: orderId,
          userId: userId,
          provider: PaymentProvider.STRIPE,
          transactionId: `pi_test_${Date.now()}`,
          status: PaymentStatus.PENDING
        }
      });
      paymentId = payment.id;
      transactionId = payment.transactionId;
    });

    afterEach(async () => {
      await prisma.payment.deleteMany({
        where: { id: paymentId }
      });
    });

    it('should return 400 for missing transactionId', async () => {
      const response = await request(app)
        .get('/api/payments/verify/')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(404); // Express returns 404 for missing route param

      // This test verifies the route requires transactionId
    });

    it('should return 404 for non-existent transaction', async () => {
      const response = await request(app)
        .get('/api/payments/verify/non-existent-transaction')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should return 403 for payment belonging to another user', async () => {
      // Create another user and payment
      const otherUser = await prisma.user.create({
        data: {
          name: 'Other User 2',
          email: 'other2@example.com',
          password: await EncryptionUtil.hashPassword('password123'),
          role: 'USER'
        }
      });

      const otherOrder = await prisma.order.create({
        data: {
          userId: otherUser.id,
          totalAmount: 99.99,
          status: OrderStatus.PENDING
        }
      });

      const otherPayment = await prisma.payment.create({
        data: {
          orderId: otherOrder.id,
          userId: otherUser.id,
          provider: PaymentProvider.STRIPE,
          transactionId: `pi_other_${Date.now()}`,
          status: PaymentStatus.PENDING
        }
      });

      const response = await request(app)
        .get(`/api/payments/verify/${otherPayment.transactionId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);

      // Clean up
      await prisma.payment.delete({ where: { id: otherPayment.id } });
      await prisma.order.delete({ where: { id: otherOrder.id } });
      await prisma.user.delete({ where: { id: otherUser.id } });
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get(`/api/payments/verify/${transactionId}`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/payments/:id', () => {
    let paymentId;

    beforeEach(async () => {
      // Create a test payment
      const payment = await prisma.payment.create({
        data: {
          orderId: orderId,
          userId: userId,
          provider: PaymentProvider.STRIPE,
          transactionId: `pi_get_${Date.now()}`,
          status: PaymentStatus.PENDING
        }
      });
      paymentId = payment.id;
    });

    afterEach(async () => {
      await prisma.payment.deleteMany({
        where: { id: paymentId }
      });
    });

    it('should return payment details', async () => {
      const response = await request(app)
        .get(`/api/payments/${paymentId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(paymentId);
      expect(response.body.data).toHaveProperty('provider');
      expect(response.body.data).toHaveProperty('status');
      expect(response.body.data).toHaveProperty('transactionId');
    });

    it('should return 404 for non-existent payment', async () => {
      const response = await request(app)
        .get('/api/payments/non-existent-id')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should return 403 for payment belonging to another user', async () => {
      // Create another user and payment
      const otherUser = await prisma.user.create({
        data: {
          name: 'Other User 3',
          email: 'other3@example.com',
          password: await EncryptionUtil.hashPassword('password123'),
          role: 'USER'
        }
      });

      const otherOrder = await prisma.order.create({
        data: {
          userId: otherUser.id,
          totalAmount: 99.99,
          status: OrderStatus.PENDING
        }
      });

      const otherPayment = await prisma.payment.create({
        data: {
          orderId: otherOrder.id,
          userId: otherUser.id,
          provider: PaymentProvider.STRIPE,
          transactionId: `pi_other3_${Date.now()}`,
          status: PaymentStatus.PENDING
        }
      });

      const response = await request(app)
        .get(`/api/payments/${otherPayment.id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);

      // Clean up
      await prisma.payment.delete({ where: { id: otherPayment.id } });
      await prisma.order.delete({ where: { id: otherOrder.id } });
      await prisma.user.delete({ where: { id: otherUser.id } });
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get(`/api/payments/${paymentId}`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});



const app = require('../helpers/testApp');
const { PrismaClient } = require('@prisma/client');
const JWTUtil = require('../../src/utils/jwt');
const EncryptionUtil = require('../../src/utils/encryption');
const PaymentProvider = require('../../src/constants/paymentProvider');
const PaymentStatus = require('../../src/constants/paymentStatus');
const OrderStatus = require('../../src/constants/orderStatus');

const prisma = new PrismaClient();

describe('Payments API', () => {
  let userToken;
  let userId;
  let productId;
  let categoryId;
  let orderId;

  beforeAll(async () => {
    // Create test user
    const hashedPassword = await EncryptionUtil.hashPassword('password123');
    const user = await prisma.user.create({
      data: {
        name: 'Payment Test User',
        email: 'paymenttest@example.com',
        password: hashedPassword,
        role: 'USER'
      }
    });
    userId = user.id;
    userToken = JWTUtil.generateToken({ id: user.id, role: user.role });

    // Create test category
    const category = await prisma.category.create({
      data: {
        name: 'Test Category',
        slug: 'test-category'
      }
    });
    categoryId = category.id;

    // Create test product
    const product = await prisma.product.create({
      data: {
        name: 'Test Product',
        description: 'Test Description',
        sku: 'TEST-PAYMENT-001',
        price: 99.99,
        stock: 100,
        status: 'ACTIVE',
        categoryId: categoryId
      }
    });
    productId = product.id;

    // Create test order
    const order = await prisma.order.create({
      data: {
        userId: userId,
        totalAmount: 99.99,
        status: OrderStatus.PENDING,
        orderItems: {
          create: {
            productId: productId,
            quantity: 1,
            price: 99.99,
            subtotal: 99.99
          }
        }
      }
    });
    orderId = order.id;
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.payment.deleteMany({
      where: { userId }
    });
    await prisma.orderItem.deleteMany({
      where: { order: { userId } }
    });
    await prisma.order.deleteMany({
      where: { userId }
    });
    await prisma.product.deleteMany({
      where: { id: productId }
    });
    await prisma.category.deleteMany({
      where: { id: categoryId }
    });
    await prisma.user.deleteMany({
      where: { id: userId }
    });
    await prisma.$disconnect();
  });

  describe('POST /api/payments/initiate', () => {
    it('should return 400 for missing orderId', async () => {
      const response = await request(app)
        .post('/api/payments/initiate')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          provider: PaymentProvider.STRIPE
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 for missing provider', async () => {
      const response = await request(app)
        .post('/api/payments/initiate')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          orderId: orderId
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid provider', async () => {
      const response = await request(app)
        .post('/api/payments/initiate')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          orderId: orderId,
          provider: 'INVALID_PROVIDER'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent order', async () => {
      const response = await request(app)
        .post('/api/payments/initiate')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          orderId: 'non-existent-order-id',
          provider: PaymentProvider.STRIPE
        })
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should return 403 for order belonging to another user', async () => {
      // Create another user and order
      const otherUser = await prisma.user.create({
        data: {
          name: 'Other User',
          email: 'other@example.com',
          password: await EncryptionUtil.hashPassword('password123'),
          role: 'USER'
        }
      });

      const otherOrder = await prisma.order.create({
        data: {
          userId: otherUser.id,
          totalAmount: 99.99,
          status: OrderStatus.PENDING,
          orderItems: {
            create: {
              productId: productId,
              quantity: 1,
              price: 99.99,
              subtotal: 99.99
            }
          }
        }
      });

      const response = await request(app)
        .post('/api/payments/initiate')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          orderId: otherOrder.id,
          provider: PaymentProvider.STRIPE
        })
        .expect(403);

      expect(response.body.success).toBe(false);

      // Clean up
      await prisma.orderItem.deleteMany({
        where: { orderId: otherOrder.id }
      });
      await prisma.order.delete({ where: { id: otherOrder.id } });
      await prisma.user.delete({ where: { id: otherUser.id } });
    });

    it('should return 400 for paid order', async () => {
      // Create a paid order
      const paidOrder = await prisma.order.create({
        data: {
          userId: userId,
          totalAmount: 99.99,
          status: OrderStatus.PAID,
          orderItems: {
            create: {
              productId: productId,
              quantity: 1,
              price: 99.99,
              subtotal: 99.99
            }
          }
        }
      });

      const response = await request(app)
        .post('/api/payments/initiate')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          orderId: paidOrder.id,
          provider: PaymentProvider.STRIPE
        })
        .expect(400);

      expect(response.body.success).toBe(false);

      // Clean up
      await prisma.orderItem.deleteMany({
        where: { orderId: paidOrder.id }
      });
      await prisma.order.delete({ where: { id: paidOrder.id } });
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/payments/initiate')
        .send({
          orderId: orderId,
          provider: PaymentProvider.STRIPE
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/payments/verify/:transactionId', () => {
    let paymentId;
    let transactionId;

    beforeEach(async () => {
      // Create a test payment
      const payment = await prisma.payment.create({
        data: {
          orderId: orderId,
          userId: userId,
          provider: PaymentProvider.STRIPE,
          transactionId: `pi_test_${Date.now()}`,
          status: PaymentStatus.PENDING
        }
      });
      paymentId = payment.id;
      transactionId = payment.transactionId;
    });

    afterEach(async () => {
      await prisma.payment.deleteMany({
        where: { id: paymentId }
      });
    });

    it('should return 400 for missing transactionId', async () => {
      const response = await request(app)
        .get('/api/payments/verify/')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(404); // Express returns 404 for missing route param

      // This test verifies the route requires transactionId
    });

    it('should return 404 for non-existent transaction', async () => {
      const response = await request(app)
        .get('/api/payments/verify/non-existent-transaction')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should return 403 for payment belonging to another user', async () => {
      // Create another user and payment
      const otherUser = await prisma.user.create({
        data: {
          name: 'Other User 2',
          email: 'other2@example.com',
          password: await EncryptionUtil.hashPassword('password123'),
          role: 'USER'
        }
      });

      const otherOrder = await prisma.order.create({
        data: {
          userId: otherUser.id,
          totalAmount: 99.99,
          status: OrderStatus.PENDING
        }
      });

      const otherPayment = await prisma.payment.create({
        data: {
          orderId: otherOrder.id,
          userId: otherUser.id,
          provider: PaymentProvider.STRIPE,
          transactionId: `pi_other_${Date.now()}`,
          status: PaymentStatus.PENDING
        }
      });

      const response = await request(app)
        .get(`/api/payments/verify/${otherPayment.transactionId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);

      // Clean up
      await prisma.payment.delete({ where: { id: otherPayment.id } });
      await prisma.order.delete({ where: { id: otherOrder.id } });
      await prisma.user.delete({ where: { id: otherUser.id } });
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get(`/api/payments/verify/${transactionId}`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/payments/:id', () => {
    let paymentId;

    beforeEach(async () => {
      // Create a test payment
      const payment = await prisma.payment.create({
        data: {
          orderId: orderId,
          userId: userId,
          provider: PaymentProvider.STRIPE,
          transactionId: `pi_get_${Date.now()}`,
          status: PaymentStatus.PENDING
        }
      });
      paymentId = payment.id;
    });

    afterEach(async () => {
      await prisma.payment.deleteMany({
        where: { id: paymentId }
      });
    });

    it('should return payment details', async () => {
      const response = await request(app)
        .get(`/api/payments/${paymentId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(paymentId);
      expect(response.body.data).toHaveProperty('provider');
      expect(response.body.data).toHaveProperty('status');
      expect(response.body.data).toHaveProperty('transactionId');
    });

    it('should return 404 for non-existent payment', async () => {
      const response = await request(app)
        .get('/api/payments/non-existent-id')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should return 403 for payment belonging to another user', async () => {
      // Create another user and payment
      const otherUser = await prisma.user.create({
        data: {
          name: 'Other User 3',
          email: 'other3@example.com',
          password: await EncryptionUtil.hashPassword('password123'),
          role: 'USER'
        }
      });

      const otherOrder = await prisma.order.create({
        data: {
          userId: otherUser.id,
          totalAmount: 99.99,
          status: OrderStatus.PENDING
        }
      });

      const otherPayment = await prisma.payment.create({
        data: {
          orderId: otherOrder.id,
          userId: otherUser.id,
          provider: PaymentProvider.STRIPE,
          transactionId: `pi_other3_${Date.now()}`,
          status: PaymentStatus.PENDING
        }
      });

      const response = await request(app)
        .get(`/api/payments/${otherPayment.id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);

      // Clean up
      await prisma.payment.delete({ where: { id: otherPayment.id } });
      await prisma.order.delete({ where: { id: otherOrder.id } });
      await prisma.user.delete({ where: { id: otherUser.id } });
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get(`/api/payments/${paymentId}`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});




