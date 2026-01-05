const Product = require('../../../src/core/entities/Product');
const ProductStatus = require('../../../src/constants/productStatus');

describe('Product Entity', () => {
  describe('Constructor', () => {
    it('should create a product with valid data', () => {
      const productData = {
        id: '123',
        name: 'Test Product',
        description: 'Test Description',
        sku: 'TEST-001',
        price: 99.99,
        stock: 10,
        status: ProductStatus.ACTIVE,
        categoryId: 'cat-123',
        images: ['image1.jpg'],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const product = new Product(productData);

      expect(product.id).toBe(productData.id);
      expect(product.name).toBe(productData.name);
      expect(product.stock).toBe(10);
      expect(product.status).toBe(ProductStatus.ACTIVE);
    });

    it('should default status to DRAFT if not provided', () => {
      const product = new Product({
        id: '123',
        name: 'Test Product',
        sku: 'TEST-001',
        price: 99.99
      });

      expect(product.status).toBe(ProductStatus.DRAFT);
    });

    it('should default stock to 0 if not provided', () => {
      const product = new Product({
        id: '123',
        name: 'Test Product',
        sku: 'TEST-001',
        price: 99.99
      });

      expect(product.stock).toBe(0);
    });

    it('should handle empty images array', () => {
      const product = new Product({
        id: '123',
        name: 'Test Product',
        sku: 'TEST-001',
        price: 99.99,
        images: []
      });

      expect(product.images).toEqual([]);
    });
  });

  describe('isActive', () => {
    it('should return true for active product', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        status: ProductStatus.ACTIVE
      });

      expect(product.isActive()).toBe(true);
    });

    it('should return false for inactive product', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        status: ProductStatus.INACTIVE
      });

      expect(product.isActive()).toBe(false);
    });
  });

  describe('isInStock', () => {
    it('should return true when stock > 0', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        stock: 10
      });

      expect(product.isInStock()).toBe(true);
    });

    it('should return false when stock is 0', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        stock: 0
      });

      expect(product.isInStock()).toBe(false);
    });
  });

  describe('isAvailable', () => {
    it('should return true for active product with stock', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        stock: 10,
        status: ProductStatus.ACTIVE
      });

      expect(product.isAvailable()).toBe(true);
    });

    it('should return false for inactive product', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        stock: 10,
        status: ProductStatus.INACTIVE
      });

      expect(product.isAvailable()).toBe(false);
    });

    it('should return false for active product without stock', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        stock: 0,
        status: ProductStatus.ACTIVE
      });

      expect(product.isAvailable()).toBe(false);
    });
  });

  describe('hasAvailableStock', () => {
    it('should return true when stock >= quantity', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        stock: 10
      });

      expect(product.hasAvailableStock(5)).toBe(true);
      expect(product.hasAvailableStock(10)).toBe(true);
    });

    it('should return false when stock < quantity', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        stock: 5
      });

      expect(product.hasAvailableStock(10)).toBe(false);
    });
  });

  describe('reduceStock', () => {
    it('should reduce stock by quantity', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        stock: 10
      });

      product.reduceStock(3);
      expect(product.stock).toBe(7);
    });

    it('should throw error when insufficient stock', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        stock: 5
      });

      expect(() => product.reduceStock(10)).toThrow('Insufficient stock');
    });
  });

  describe('increaseStock', () => {
    it('should increase stock by quantity', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        stock: 10
      });

      product.increaseStock(5);
      expect(product.stock).toBe(15);
    });

    it('should throw error for negative quantity', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        stock: 10
      });

      expect(() => product.increaseStock(-5)).toThrow('Quantity must be positive');
    });
  });

  describe('activate', () => {
    it('should activate product with stock', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        stock: 10,
        status: ProductStatus.DRAFT
      });

      product.activate();
      expect(product.status).toBe(ProductStatus.ACTIVE);
    });

    it('should throw error when activating product without stock', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        stock: 0,
        status: ProductStatus.DRAFT
      });

      expect(() => product.activate()).toThrow('Cannot activate product with zero stock');
    });
  });

  describe('deactivate', () => {
    it('should deactivate product', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        status: ProductStatus.ACTIVE
      });

      product.deactivate();
      expect(product.status).toBe(ProductStatus.INACTIVE);
    });
  });

  describe('discontinue', () => {
    it('should mark product as discontinued', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        status: ProductStatus.ACTIVE
      });

      product.discontinue();
      expect(product.status).toBe(ProductStatus.DISCONTINUED);
    });
  });

  describe('addImage', () => {
    it('should add image to product', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        images: []
      });

      product.addImage('image1.jpg');
      expect(product.images).toContain('image1.jpg');
    });

    it('should not add duplicate image', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        images: ['image1.jpg']
      });

      product.addImage('image1.jpg');
      expect(product.images.filter(img => img === 'image1.jpg').length).toBe(1);
    });
  });

  describe('removeImage', () => {
    it('should remove image from product', () => {
      const product = new Product({
        id: '123',
        name: 'Test',
        sku: 'TEST-001',
        price: 99.99,
        images: ['image1.jpg', 'image2.jpg']
      });

      product.removeImage('image1.jpg');
      expect(product.images).not.toContain('image1.jpg');
      expect(product.images).toContain('image2.jpg');
    });
  });

  describe('validateForActivation', () => {
    it('should return valid for complete product', () => {
      const product = new Product({
        id: '123',
        name: 'Test Product',
        sku: 'TEST-001',
        price: 99.99,
        stock: 10
      });

      const validation = product.validateForActivation();
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should return errors for incomplete product', () => {
      const product = new Product({
        id: '123',
        name: '',
        sku: 'TEST-001',
        price: 0,
        stock: 0
      });

      const validation = product.validateForActivation();
      expect(validation.isValid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
    });
  });

  describe('toJSON', () => {
    it('should return product object with computed fields', () => {
      const product = new Product({
        id: '123',
        name: 'Test Product',
        sku: 'TEST-001',
        price: 99.99,
        stock: 10,
        status: ProductStatus.ACTIVE
      });

      const json = product.toJSON();
      expect(json).toHaveProperty('id');
      expect(json).toHaveProperty('name');
      expect(json).toHaveProperty('sku');
      expect(json).toHaveProperty('price');
      expect(json).toHaveProperty('stock');
      expect(json).toHaveProperty('status');
      expect(json).toHaveProperty('isAvailable');
      expect(json.isAvailable).toBe(true);
    });
  });
});

