const StockReducer = require('../../../src/algorithms/stockManagement/StockReducer');

describe('StockReducer', () => {
  describe('validateStockAvailability', () => {
    it('should validate stock availability correctly', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 5 },
        { productId: '2', name: 'Product 2', stock: 20, quantity: 10 }
      ];

      const result = StockReducer.validateStockAvailability(products);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect insufficient stock', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 5, quantity: 10 }
      ];

      const result = StockReducer.validateStockAvailability(products);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0]).toContain('Insufficient stock');
    });

    it('should detect negative stock', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: -5, quantity: 2 }
      ];

      const result = StockReducer.validateStockAvailability(products);

      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('negative stock');
    });

    it('should detect invalid quantity', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 0 }
      ];

      const result = StockReducer.validateStockAvailability(products);

      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('Invalid quantity');
    });

    it('should handle multiple products with mixed validity', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 5 }, // Valid
        { productId: '2', name: 'Product 2', stock: 5, quantity: 10 }, // Insufficient
        { productId: '3', name: 'Product 3', stock: 20, quantity: 15 } // Valid
      ];

      const result = StockReducer.validateStockAvailability(products);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0]).toContain('Product 2');
    });

    it('should return error for non-array input', () => {
      const result = StockReducer.validateStockAvailability(null);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Products must be an array');
    });

    it('should return error for empty array', () => {
      const result = StockReducer.validateStockAvailability([]);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Products array cannot be empty');
    });

    it('should handle products with missing fields', () => {
      const products = [
        { productId: '1', stock: 10 } // Missing quantity
      ];

      const result = StockReducer.validateStockAvailability(products);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('reduceStock', () => {
    it('should calculate new stock levels correctly', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 5 },
        { productId: '2', name: 'Product 2', stock: 20, quantity: 10 }
      ];

      const result = StockReducer.reduceStock(products);

      expect(result).toHaveLength(2);
      expect(result[0].newStock).toBe(5); // 10 - 5
      expect(result[1].newStock).toBe(10); // 20 - 10
    });

    it('should throw error for insufficient stock', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 5, quantity: 10 }
      ];

      expect(() => {
        StockReducer.reduceStock(products);
      }).toThrow('Stock reduction failed');
    });

    it('should not mutate original products array', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 5 }
      ];

      const originalStock = products[0].stock;
      StockReducer.reduceStock(products);

      expect(products[0].stock).toBe(originalStock);
    });

    it('should handle exact stock match', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 10 }
      ];

      const result = StockReducer.reduceStock(products);

      expect(result[0].newStock).toBe(0);
    });
  });

  describe('prepareStockReduction', () => {
    it('should prepare stock reduction data for database update', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 5 },
        { productId: '2', name: 'Product 2', stock: 20, quantity: 10 }
      ];

      const result = StockReducer.prepareStockReduction(products);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        productId: '1',
        newStock: 5
      });
      expect(result[1]).toEqual({
        productId: '2',
        newStock: 10
      });
    });

    it('should throw error for insufficient stock', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 5, quantity: 10 }
      ];

      expect(() => {
        StockReducer.prepareStockReduction(products);
      }).toThrow('Stock reduction failed');
    });

    it('should handle products with id instead of productId', () => {
      const products = [
        { id: '1', name: 'Product 1', stock: 10, quantity: 5 }
      ];

      const result = StockReducer.prepareStockReduction(products);

      expect(result[0].productId).toBe('1');
    });
  });
});




describe('StockReducer', () => {
  describe('validateStockAvailability', () => {
    it('should validate stock availability correctly', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 5 },
        { productId: '2', name: 'Product 2', stock: 20, quantity: 10 }
      ];

      const result = StockReducer.validateStockAvailability(products);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect insufficient stock', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 5, quantity: 10 }
      ];

      const result = StockReducer.validateStockAvailability(products);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0]).toContain('Insufficient stock');
    });

    it('should detect negative stock', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: -5, quantity: 2 }
      ];

      const result = StockReducer.validateStockAvailability(products);

      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('negative stock');
    });

    it('should detect invalid quantity', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 0 }
      ];

      const result = StockReducer.validateStockAvailability(products);

      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('Invalid quantity');
    });

    it('should handle multiple products with mixed validity', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 5 }, // Valid
        { productId: '2', name: 'Product 2', stock: 5, quantity: 10 }, // Insufficient
        { productId: '3', name: 'Product 3', stock: 20, quantity: 15 } // Valid
      ];

      const result = StockReducer.validateStockAvailability(products);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0]).toContain('Product 2');
    });

    it('should return error for non-array input', () => {
      const result = StockReducer.validateStockAvailability(null);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Products must be an array');
    });

    it('should return error for empty array', () => {
      const result = StockReducer.validateStockAvailability([]);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Products array cannot be empty');
    });

    it('should handle products with missing fields', () => {
      const products = [
        { productId: '1', stock: 10 } // Missing quantity
      ];

      const result = StockReducer.validateStockAvailability(products);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('reduceStock', () => {
    it('should calculate new stock levels correctly', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 5 },
        { productId: '2', name: 'Product 2', stock: 20, quantity: 10 }
      ];

      const result = StockReducer.reduceStock(products);

      expect(result).toHaveLength(2);
      expect(result[0].newStock).toBe(5); // 10 - 5
      expect(result[1].newStock).toBe(10); // 20 - 10
    });

    it('should throw error for insufficient stock', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 5, quantity: 10 }
      ];

      expect(() => {
        StockReducer.reduceStock(products);
      }).toThrow('Stock reduction failed');
    });

    it('should not mutate original products array', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 5 }
      ];

      const originalStock = products[0].stock;
      StockReducer.reduceStock(products);

      expect(products[0].stock).toBe(originalStock);
    });

    it('should handle exact stock match', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 10 }
      ];

      const result = StockReducer.reduceStock(products);

      expect(result[0].newStock).toBe(0);
    });
  });

  describe('prepareStockReduction', () => {
    it('should prepare stock reduction data for database update', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 10, quantity: 5 },
        { productId: '2', name: 'Product 2', stock: 20, quantity: 10 }
      ];

      const result = StockReducer.prepareStockReduction(products);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        productId: '1',
        newStock: 5
      });
      expect(result[1]).toEqual({
        productId: '2',
        newStock: 10
      });
    });

    it('should throw error for insufficient stock', () => {
      const products = [
        { productId: '1', name: 'Product 1', stock: 5, quantity: 10 }
      ];

      expect(() => {
        StockReducer.prepareStockReduction(products);
      }).toThrow('Stock reduction failed');
    });

    it('should handle products with id instead of productId', () => {
      const products = [
        { id: '1', name: 'Product 1', stock: 10, quantity: 5 }
      ];

      const result = StockReducer.prepareStockReduction(products);

      expect(result[0].productId).toBe('1');
    });
  });
});




