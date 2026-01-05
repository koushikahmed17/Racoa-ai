const Order = require('../../../src/core/entities/Order');
const OrderItem = require('../../../src/core/entities/OrderItem');
const OrderStatus = require('../../../src/constants/orderStatus');

describe('Order Entity', () => {
  describe('Constructor', () => {
    it('should create an order with valid data', () => {
      const orderData = {
        id: 'order-123',
        userId: 'user-123',
        totalAmount: 199.98,
        status: OrderStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const order = new Order(orderData);

      expect(order.id).toBe(orderData.id);
      expect(order.userId).toBe(orderData.userId);
      expect(order.totalAmount).toBe(199.98);
      expect(order.status).toBe(OrderStatus.PENDING);
    });

    it('should default status to PENDING if not provided', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        totalAmount: 100
      });

      expect(order.status).toBe(OrderStatus.PENDING);
    });

    it('should convert orderItems to OrderItem entities', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        totalAmount: 100,
        orderItems: [
          { id: 'item-1', productId: 'prod-1', quantity: 2, price: 50 }
        ]
      });

      expect(order.items).toHaveLength(1);
      expect(order.items[0]).toBeInstanceOf(OrderItem);
    });

    it('should handle empty orderItems array', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        totalAmount: 100,
        orderItems: []
      });

      expect(order.items).toHaveLength(0);
    });
  });

  describe('calculateTotal', () => {
    it('should calculate total from items', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        orderItems: [
          { productId: 'prod-1', quantity: 2, price: 50 },
          { productId: 'prod-2', quantity: 1, price: 30 }
        ]
      });

      const total = order.calculateTotal();
      expect(total).toBe(130); // (2 * 50) + (1 * 30)
    });

    it('should return 0 for empty order', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        orderItems: []
      });

      const total = order.calculateTotal();
      expect(total).toBe(0);
    });
  });

  describe('getTotalAmount', () => {
    it('should return totalAmount if set', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        totalAmount: 150
      });

      expect(order.getTotalAmount()).toBe(150);
    });

    it('should calculate total if not set', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        orderItems: [
          { productId: 'prod-1', quantity: 2, price: 50 }
        ]
      });

      expect(order.getTotalAmount()).toBe(100);
    });
  });

  describe('addItem', () => {
    it('should add item to order and recalculate total', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        orderItems: [
          { productId: 'prod-1', quantity: 1, price: 50 }
        ]
      });

      order.addItem({ productId: 'prod-2', quantity: 2, price: 30 });
      expect(order.items).toHaveLength(2);
      expect(order.getTotalAmount()).toBe(110); // 50 + (2 * 30)
    });
  });

  describe('isPending', () => {
    it('should return true for pending order', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        status: OrderStatus.PENDING
      });

      expect(order.isPending()).toBe(true);
    });

    it('should return false for paid order', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        status: OrderStatus.PAID
      });

      expect(order.isPending()).toBe(false);
    });
  });

  describe('isPaid', () => {
    it('should return true for paid order', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        status: OrderStatus.PAID
      });

      expect(order.isPaid()).toBe(true);
    });
  });

  describe('isCanceled', () => {
    it('should return true for canceled order', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        status: OrderStatus.CANCELED
      });

      expect(order.isCanceled()).toBe(true);
    });
  });

  describe('canBeCanceled', () => {
    it('should return true for pending order', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        status: OrderStatus.PENDING
      });

      expect(order.canBeCanceled()).toBe(true);
    });

    it('should return false for paid order', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        status: OrderStatus.PAID
      });

      expect(order.canBeCanceled()).toBe(false);
    });
  });

  describe('canBeModified', () => {
    it('should return true for pending order', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        status: OrderStatus.PENDING
      });

      expect(order.canBeModified()).toBe(true);
    });

    it('should return false for paid order', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        status: OrderStatus.PAID
      });

      expect(order.canBeModified()).toBe(false);
    });
  });

  describe('validate', () => {
    it('should return valid for complete order', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        totalAmount: 100,
        orderItems: [
          { productId: 'prod-1', quantity: 2, price: 50 }
        ]
      });

      const validation = order.validate();
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should return errors for order without userId', () => {
      const order = new Order({
        id: 'order-123',
        orderItems: [
          { productId: 'prod-1', quantity: 2, price: 50 }
        ]
      });

      const validation = order.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
    });

    it('should return errors for order without items', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        orderItems: []
      });

      const validation = order.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Order must have at least one item');
    });

    it('should validate total amount matches calculated total', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        totalAmount: 200, // Wrong total
        orderItems: [
          { productId: 'prod-1', quantity: 2, price: 50 } // Should be 100
        ]
      });

      const validation = order.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors.some(err => err.includes('Total amount mismatch'))).toBe(true);
    });
  });

  describe('toObject', () => {
    it('should return order object with items', () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        totalAmount: 100,
        orderItems: [
          { productId: 'prod-1', quantity: 2, price: 50 }
        ]
      });

      const obj = order.toObject();
      expect(obj).toHaveProperty('id');
      expect(obj).toHaveProperty('userId');
      expect(obj).toHaveProperty('totalAmount');
      expect(obj).toHaveProperty('status');
      expect(obj).toHaveProperty('items');
      expect(obj.items).toHaveLength(1);
    });
  });
});

