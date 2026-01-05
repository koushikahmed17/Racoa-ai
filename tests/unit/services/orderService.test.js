const OrderService = require('../../../src/services/orderService');
const OrderRepository = require('../../../src/repositories/OrderRepository');
const ProductRepository = require('../../../src/repositories/ProductRepository');
const Order = require('../../../src/core/entities/Order');
const Product = require('../../../src/core/entities/Product');
const ApiError = require('../../../src/utils/apiError');

jest.mock('../../../src/repositories/OrderRepository');
jest.mock('../../../src/repositories/ProductRepository');
jest.mock('../../../src/config/database', () => ({
  prisma: {
    $transaction: jest.fn((callback) => callback({}))
  }
}));

describe('OrderService', () => {
  let orderService;
  let mockOrderRepository;
  let mockProductRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    orderService = new OrderService();
    mockOrderRepository = orderService.orderRepository;
    mockProductRepository = orderService.productRepository;
  });

  describe('createOrder', () => {
    const userId = 'user-123';
    const items = [
      { productId: 'product-1', quantity: 2 },
      { productId: 'product-2', quantity: 1 }
    ];

    it('should create order successfully', async () => {
      const mockProducts = [
        new Product({
          id: 'product-1',
          name: 'Product 1',
          price: 10.50,
          stock: 10,
          status: 'ACTIVE'
        }),
        new Product({
          id: 'product-2',
          name: 'Product 2',
          price: 20.00,
          stock: 5,
          status: 'ACTIVE'
        })
      ];

      const mockOrder = new Order({
        id: 'order-123',
        userId,
        totalAmount: 41.00, // (10.50 * 2) + (20.00 * 1)
        status: 'PENDING',
        orderItems: [
          {
            productId: 'product-1',
            quantity: 2,
            price: 10.50,
            subtotal: 21.00
          },
          {
            productId: 'product-2',
            quantity: 1,
            price: 20.00,
            subtotal: 20.00
          }
        ]
      });

      mockProductRepository.findAll.mockResolvedValue(mockProducts);
      mockOrderRepository.createOrderWithItems.mockResolvedValue(mockOrder);

      const result = await orderService.createOrder(userId, items);

      expect(mockProductRepository.findAll).toHaveBeenCalled();
      expect(mockOrderRepository.createOrderWithItems).toHaveBeenCalled();
      expect(result).toBeInstanceOf(Order);
      expect(result.id).toBe('order-123');
    });

    it('should throw error if user ID is missing', async () => {
      await expect(
        orderService.createOrder(null, items)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if items array is empty', async () => {
      await expect(
        orderService.createOrder(userId, [])
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if product not found', async () => {
      mockProductRepository.findAll.mockResolvedValue([]);

      await expect(
        orderService.createOrder(userId, items)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error for insufficient stock', async () => {
      const mockProducts = [
        new Product({
          id: 'product-1',
          name: 'Product 1',
          price: 10.50,
          stock: 1, // Less than requested quantity
          status: 'ACTIVE'
        })
      ];

      mockProductRepository.findAll.mockResolvedValue(mockProducts);

      await expect(
        orderService.createOrder(userId, [{ productId: 'product-1', quantity: 2 }])
      ).rejects.toThrow(ApiError);
    });

    it('should throw error for inactive product', async () => {
      const mockProducts = [
        new Product({
          id: 'product-1',
          name: 'Product 1',
          price: 10.50,
          stock: 10,
          status: 'INACTIVE' // Not active
        })
      ];

      mockProductRepository.findAll.mockResolvedValue([]); // Filtered out

      await expect(
        orderService.createOrder(userId, [{ productId: 'product-1', quantity: 2 }])
      ).rejects.toThrow(ApiError);
    });
  });

  describe('getMyOrders', () => {
    const userId = 'user-123';

    it('should get orders for user', async () => {
      const mockOrders = [
        new Order({
          id: 'order-1',
          userId,
          totalAmount: 100.00,
          status: 'PENDING'
        }),
        new Order({
          id: 'order-2',
          userId,
          totalAmount: 200.00,
          status: 'PAID'
        })
      ];

      mockOrderRepository.findByUserId.mockResolvedValue(mockOrders);
      mockOrderRepository.countByUserId.mockResolvedValue(2);

      const result = await orderService.getMyOrders(userId, { page: 1, limit: 20 });

      expect(mockOrderRepository.findByUserId).toHaveBeenCalledWith(userId, {
        page: 1,
        limit: 20
      });
      expect(result.orders).toHaveLength(2);
      expect(result.pagination.total).toBe(2);
    });

    it('should throw error if user ID is missing', async () => {
      await expect(
        orderService.getMyOrders(null)
      ).rejects.toThrow(ApiError);
    });
  });

  describe('getOrderDetails', () => {
    const userId = 'user-123';
    const orderId = 'order-123';

    it('should get order details for user', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId,
        totalAmount: 100.00,
        status: 'PENDING'
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);

      const result = await orderService.getOrderDetails(userId, orderId);

      expect(mockOrderRepository.findById).toHaveBeenCalledWith(orderId);
      expect(result).toBeInstanceOf(Order);
      expect(result.id).toBe(orderId);
    });

    it('should throw error if order not found', async () => {
      mockOrderRepository.findById.mockResolvedValue(null);

      await expect(
        orderService.getOrderDetails(userId, orderId)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if user tries to access another user\'s order', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId: 'other-user-123', // Different user
        totalAmount: 100.00,
        status: 'PENDING'
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);

      await expect(
        orderService.getOrderDetails(userId, orderId)
      ).rejects.toThrow(ApiError);
    });
  });

  describe('cancelOrder', () => {
    const userId = 'user-123';
    const orderId = 'order-123';

    it('should cancel pending order', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId,
        totalAmount: 100.00,
        status: 'PENDING'
      });

      const canceledOrder = new Order({
        id: orderId,
        userId,
        totalAmount: 100.00,
        status: 'CANCELED'
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);
      mockOrderRepository.updateStatus.mockResolvedValue(canceledOrder);

      const result = await orderService.cancelOrder(userId, orderId);

      expect(mockOrderRepository.updateStatus).toHaveBeenCalledWith(orderId, 'CANCELED');
      expect(result.status).toBe('CANCELED');
    });

    it('should throw error if trying to cancel paid order', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId,
        totalAmount: 100.00,
        status: 'PAID' // Already paid
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);

      await expect(
        orderService.cancelOrder(userId, orderId)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if order not found', async () => {
      mockOrderRepository.findById.mockResolvedValue(null);

      await expect(
        orderService.cancelOrder(userId, orderId)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if user tries to cancel another user\'s order', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId: 'other-user-123',
        totalAmount: 100.00,
        status: 'PENDING'
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);

      await expect(
        orderService.cancelOrder(userId, orderId)
      ).rejects.toThrow(ApiError);
    });
  });
});



const OrderRepository = require('../../../src/repositories/OrderRepository');
const ProductRepository = require('../../../src/repositories/ProductRepository');
const Order = require('../../../src/core/entities/Order');
const Product = require('../../../src/core/entities/Product');
const ApiError = require('../../../src/utils/apiError');

jest.mock('../../../src/repositories/OrderRepository');
jest.mock('../../../src/repositories/ProductRepository');
jest.mock('../../../src/config/database', () => ({
  prisma: {
    $transaction: jest.fn((callback) => callback({}))
  }
}));

describe('OrderService', () => {
  let orderService;
  let mockOrderRepository;
  let mockProductRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    orderService = new OrderService();
    mockOrderRepository = orderService.orderRepository;
    mockProductRepository = orderService.productRepository;
  });

  describe('createOrder', () => {
    const userId = 'user-123';
    const items = [
      { productId: 'product-1', quantity: 2 },
      { productId: 'product-2', quantity: 1 }
    ];

    it('should create order successfully', async () => {
      const mockProducts = [
        new Product({
          id: 'product-1',
          name: 'Product 1',
          price: 10.50,
          stock: 10,
          status: 'ACTIVE'
        }),
        new Product({
          id: 'product-2',
          name: 'Product 2',
          price: 20.00,
          stock: 5,
          status: 'ACTIVE'
        })
      ];

      const mockOrder = new Order({
        id: 'order-123',
        userId,
        totalAmount: 41.00, // (10.50 * 2) + (20.00 * 1)
        status: 'PENDING',
        orderItems: [
          {
            productId: 'product-1',
            quantity: 2,
            price: 10.50,
            subtotal: 21.00
          },
          {
            productId: 'product-2',
            quantity: 1,
            price: 20.00,
            subtotal: 20.00
          }
        ]
      });

      mockProductRepository.findAll.mockResolvedValue(mockProducts);
      mockOrderRepository.createOrderWithItems.mockResolvedValue(mockOrder);

      const result = await orderService.createOrder(userId, items);

      expect(mockProductRepository.findAll).toHaveBeenCalled();
      expect(mockOrderRepository.createOrderWithItems).toHaveBeenCalled();
      expect(result).toBeInstanceOf(Order);
      expect(result.id).toBe('order-123');
    });

    it('should throw error if user ID is missing', async () => {
      await expect(
        orderService.createOrder(null, items)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if items array is empty', async () => {
      await expect(
        orderService.createOrder(userId, [])
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if product not found', async () => {
      mockProductRepository.findAll.mockResolvedValue([]);

      await expect(
        orderService.createOrder(userId, items)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error for insufficient stock', async () => {
      const mockProducts = [
        new Product({
          id: 'product-1',
          name: 'Product 1',
          price: 10.50,
          stock: 1, // Less than requested quantity
          status: 'ACTIVE'
        })
      ];

      mockProductRepository.findAll.mockResolvedValue(mockProducts);

      await expect(
        orderService.createOrder(userId, [{ productId: 'product-1', quantity: 2 }])
      ).rejects.toThrow(ApiError);
    });

    it('should throw error for inactive product', async () => {
      const mockProducts = [
        new Product({
          id: 'product-1',
          name: 'Product 1',
          price: 10.50,
          stock: 10,
          status: 'INACTIVE' // Not active
        })
      ];

      mockProductRepository.findAll.mockResolvedValue([]); // Filtered out

      await expect(
        orderService.createOrder(userId, [{ productId: 'product-1', quantity: 2 }])
      ).rejects.toThrow(ApiError);
    });
  });

  describe('getMyOrders', () => {
    const userId = 'user-123';

    it('should get orders for user', async () => {
      const mockOrders = [
        new Order({
          id: 'order-1',
          userId,
          totalAmount: 100.00,
          status: 'PENDING'
        }),
        new Order({
          id: 'order-2',
          userId,
          totalAmount: 200.00,
          status: 'PAID'
        })
      ];

      mockOrderRepository.findByUserId.mockResolvedValue(mockOrders);
      mockOrderRepository.countByUserId.mockResolvedValue(2);

      const result = await orderService.getMyOrders(userId, { page: 1, limit: 20 });

      expect(mockOrderRepository.findByUserId).toHaveBeenCalledWith(userId, {
        page: 1,
        limit: 20
      });
      expect(result.orders).toHaveLength(2);
      expect(result.pagination.total).toBe(2);
    });

    it('should throw error if user ID is missing', async () => {
      await expect(
        orderService.getMyOrders(null)
      ).rejects.toThrow(ApiError);
    });
  });

  describe('getOrderDetails', () => {
    const userId = 'user-123';
    const orderId = 'order-123';

    it('should get order details for user', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId,
        totalAmount: 100.00,
        status: 'PENDING'
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);

      const result = await orderService.getOrderDetails(userId, orderId);

      expect(mockOrderRepository.findById).toHaveBeenCalledWith(orderId);
      expect(result).toBeInstanceOf(Order);
      expect(result.id).toBe(orderId);
    });

    it('should throw error if order not found', async () => {
      mockOrderRepository.findById.mockResolvedValue(null);

      await expect(
        orderService.getOrderDetails(userId, orderId)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if user tries to access another user\'s order', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId: 'other-user-123', // Different user
        totalAmount: 100.00,
        status: 'PENDING'
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);

      await expect(
        orderService.getOrderDetails(userId, orderId)
      ).rejects.toThrow(ApiError);
    });
  });

  describe('cancelOrder', () => {
    const userId = 'user-123';
    const orderId = 'order-123';

    it('should cancel pending order', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId,
        totalAmount: 100.00,
        status: 'PENDING'
      });

      const canceledOrder = new Order({
        id: orderId,
        userId,
        totalAmount: 100.00,
        status: 'CANCELED'
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);
      mockOrderRepository.updateStatus.mockResolvedValue(canceledOrder);

      const result = await orderService.cancelOrder(userId, orderId);

      expect(mockOrderRepository.updateStatus).toHaveBeenCalledWith(orderId, 'CANCELED');
      expect(result.status).toBe('CANCELED');
    });

    it('should throw error if trying to cancel paid order', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId,
        totalAmount: 100.00,
        status: 'PAID' // Already paid
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);

      await expect(
        orderService.cancelOrder(userId, orderId)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if order not found', async () => {
      mockOrderRepository.findById.mockResolvedValue(null);

      await expect(
        orderService.cancelOrder(userId, orderId)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if user tries to cancel another user\'s order', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId: 'other-user-123',
        totalAmount: 100.00,
        status: 'PENDING'
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);

      await expect(
        orderService.cancelOrder(userId, orderId)
      ).rejects.toThrow(ApiError);
    });
  });
});




