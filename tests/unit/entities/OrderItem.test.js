const OrderItem = require('../../../src/core/entities/OrderItem');

describe('OrderItem Entity', () => {
  describe('Constructor', () => {
    it('should create an order item with valid data', () => {
      const itemData = {
        id: 'item-123',
        orderId: 'order-123',
        productId: 'prod-123',
        quantity: 2,
        price: 50.00,
        subtotal: 100.00,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const item = new OrderItem(itemData);

      expect(item.id).toBe(itemData.id);
      expect(item.orderId).toBe(itemData.orderId);
      expect(item.productId).toBe(itemData.productId);
      expect(item.quantity).toBe(2);
      expect(item.price).toBe(50.00);
      expect(item.subtotal).toBe(100.00);
    });

    it('should calculate subtotal if not provided', () => {
      const item = new OrderItem({
        id: 'item-123',
        orderId: 'order-123',
        productId: 'prod-123',
        quantity: 3,
        price: 25.50
      });

      expect(item.subtotal).toBe(76.50); // 3 * 25.50
    });

    it('should parse quantity and price to numbers', () => {
      const item = new OrderItem({
        id: 'item-123',
        orderId: 'order-123',
        productId: 'prod-123',
        quantity: '5',
        price: '10.99'
      });

      expect(typeof item.quantity).toBe('number');
      expect(typeof item.price).toBe('number');
      expect(item.quantity).toBe(5);
      expect(item.price).toBe(10.99);
    });
  });

  describe('calculateSubtotal', () => {
    it('should calculate subtotal correctly', () => {
      const item = new OrderItem({
        id: 'item-123',
        orderId: 'order-123',
        productId: 'prod-123',
        quantity: 4,
        price: 12.50
      });

      const subtotal = item.calculateSubtotal();
      expect(subtotal).toBe(50.00); // 4 * 12.50
      expect(item.subtotal).toBe(50.00);
    });
  });

  describe('getSubtotal', () => {
    it('should return existing subtotal if set', () => {
      const item = new OrderItem({
        id: 'item-123',
        orderId: 'order-123',
        productId: 'prod-123',
        quantity: 2,
        price: 50,
        subtotal: 100
      });

      expect(item.getSubtotal()).toBe(100);
    });

    it('should calculate subtotal if not set', () => {
      const item = new OrderItem({
        id: 'item-123',
        orderId: 'order-123',
        productId: 'prod-123',
        quantity: 2,
        price: 50,
        subtotal: null
      });

      expect(item.getSubtotal()).toBe(100);
    });
  });

  describe('validate', () => {
    it('should return valid for complete order item', () => {
      const item = new OrderItem({
        id: 'item-123',
        orderId: 'order-123',
        productId: 'prod-123',
        quantity: 2,
        price: 50
      });

      const validation = item.validate();
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should return errors for missing productId', () => {
      const item = new OrderItem({
        id: 'item-123',
        orderId: 'order-123',
        quantity: 2,
        price: 50
      });

      const validation = item.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Product ID is required');
    });

    it('should return errors for invalid quantity', () => {
      const item = new OrderItem({
        id: 'item-123',
        orderId: 'order-123',
        productId: 'prod-123',
        quantity: 0,
        price: 50
      });

      const validation = item.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors.some(err => err.includes('Quantity'))).toBe(true);
    });

    it('should return errors for negative price', () => {
      const item = new OrderItem({
        id: 'item-123',
        orderId: 'order-123',
        productId: 'prod-123',
        quantity: 2,
        price: -10
      });

      const validation = item.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors.some(err => err.includes('Price'))).toBe(true);
    });
  });

  describe('toObject', () => {
    it('should return order item object', () => {
      const item = new OrderItem({
        id: 'item-123',
        orderId: 'order-123',
        productId: 'prod-123',
        quantity: 2,
        price: 50
      });

      const obj = item.toObject();
      expect(obj).toHaveProperty('id');
      expect(obj).toHaveProperty('orderId');
      expect(obj).toHaveProperty('productId');
      expect(obj).toHaveProperty('quantity');
      expect(obj).toHaveProperty('price');
      expect(obj).toHaveProperty('subtotal');
    });

    it('should include product info if product is set', () => {
      const item = new OrderItem({
        id: 'item-123',
        orderId: 'order-123',
        productId: 'prod-123',
        quantity: 2,
        price: 50,
        product: {
          id: 'prod-123',
          name: 'Test Product',
          sku: 'TEST-001'
        }
      });

      const obj = item.toObject();
      expect(obj.product).toBeDefined();
      expect(obj.product.id).toBe('prod-123');
      expect(obj.product.name).toBe('Test Product');
    });
  });
});

