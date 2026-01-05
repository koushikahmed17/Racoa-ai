const request = require('supertest');
const app = require('../helpers/testApp');
const { PrismaClient } = require('@prisma/client');
const JWTUtil = require('../../src/utils/jwt');
const EncryptionUtil = require('../../src/utils/encryption');

const prisma = new PrismaClient();

describe('Orders API', () => {
  let userToken;
  let userId;
  let productId;
  let categoryId;

  beforeAll(async () => {
    // Create test user
    const hashedPassword = await EncryptionUtil.hashPassword('password123');
    const user = await prisma.user.create({
      data: {
        name: 'Order Test User',
        email: 'ordertest@example.com',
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
        sku: 'TEST-ORDER-001',
        price: 99.99,
        stock: 100,
        status: 'ACTIVE',
        categoryId: categoryId
      }
    });
    productId = product.id;
  });

  afterAll(async () => {
    // Clean up test data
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

  describe('POST /api/orders', () => {
    it('should create an order successfully', async () => {
      const orderData = {
        items: [
          {
            productId: productId,
            quantity: 2
          }
        ]
      };

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${userToken}`)
        .send(orderData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('totalAmount');
      expect(response.body.data.status).toBe('PENDING');
      expect(response.body.data.items).toHaveLength(1);
      expect(response.body.data.items[0].quantity).toBe(2);
    });

    it('should return 400 for empty items array', async () => {
      const orderData = {
        items: []
      };

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${userToken}`)
        .send(orderData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid product ID', async () => {
      const orderData = {
        items: [
          {
            productId: 'invalid-product-id',
            quantity: 1
          }
        ]
      };

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${userToken}`)
        .send(orderData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 for insufficient stock', async () => {
      const orderData = {
        items: [
          {
            productId: productId,
            quantity: 1000 // More than available stock
          }
        ]
      };

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${userToken}`)
        .send(orderData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 401 without authentication', async () => {
      const orderData = {
        items: [
          {
            productId: productId,
            quantity: 1
          }
        ]
      };

      const response = await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/orders', () => {
    let orderId;

    beforeAll(async () => {
      // Create a test order
      const order = await prisma.order.create({
        data: {
          userId: userId,
          totalAmount: 199.98,
          status: 'PENDING',
          orderItems: {
            create: {
              productId: productId,
              quantity: 2,
              price: 99.99,
              subtotal: 199.98
            }
          }
        }
      });
      orderId = order.id;
    });

    it('should return user orders', async () => {
      const response = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/orders')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/orders/:id', () => {
    let orderId;

    beforeAll(async () => {
      // Create a test order
      const order = await prisma.order.create({
        data: {
          userId: userId,
          totalAmount: 99.99,
          status: 'PENDING',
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

    it('should return order details', async () => {
      const response = await request(app)
        .get(`/api/orders/${orderId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(orderId);
      expect(response.body.data).toHaveProperty('items');
    });

    it('should return 404 for non-existent order', async () => {
      const response = await request(app)
        .get('/api/orders/non-existent-id')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get(`/api/orders/${orderId}`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PATCH /api/orders/:id/cancel', () => {
    let orderId;

    beforeEach(async () => {
      // Create a pending order for each test
      const order = await prisma.order.create({
        data: {
          userId: userId,
          totalAmount: 99.99,
          status: 'PENDING',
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

    it('should cancel a pending order', async () => {
      const response = await request(app)
        .patch(`/api/orders/${orderId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('CANCELED');

      // Verify in database
      const order = await prisma.order.findUnique({
        where: { id: orderId }
      });
      expect(order.status).toBe('CANCELED');
    });

    it('should return 400 for canceling paid order', async () => {
      // Create a paid order
      const paidOrder = await prisma.order.create({
        data: {
          userId: userId,
          totalAmount: 99.99,
          status: 'PAID',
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
        .patch(`/api/orders/${paidOrder.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`)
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
        .patch(`/api/orders/${orderId}/cancel`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});

