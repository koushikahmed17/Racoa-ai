const OrderCalculator = require('../../../src/algorithms/calculation/OrderCalculator');

describe('OrderCalculator', () => {
  describe('calculateSubtotal', () => {
    it('should calculate subtotal correctly for valid inputs', () => {
      const price = 10.50;
      const quantity = 3;
      const subtotal = OrderCalculator.calculateSubtotal(price, quantity);
      
      expect(subtotal).toBe(31.50);
    });

    it('should handle decimal prices correctly', () => {
      const price = 9.99;
      const quantity = 2;
      const subtotal = OrderCalculator.calculateSubtotal(price, quantity);
      
      expect(subtotal).toBe(19.98);
    });

    it('should round to 2 decimal places', () => {
      const price = 10.333;
      const quantity = 3;
      const subtotal = OrderCalculator.calculateSubtotal(price, quantity);
      
      // Should round to 2 decimal places
      expect(subtotal).toBe(30.99);
    });

    it('should throw error for negative price', () => {
      expect(() => {
        OrderCalculator.calculateSubtotal(-10, 2);
      }).toThrow('Price cannot be negative');
    });

    it('should throw error for zero quantity', () => {
      expect(() => {
        OrderCalculator.calculateSubtotal(10, 0);
      }).toThrow('Quantity must be a positive integer');
    });

    it('should throw error for negative quantity', () => {
      expect(() => {
        OrderCalculator.calculateSubtotal(10, -1);
      }).toThrow('Quantity must be a positive integer');
    });

    it('should throw error for non-integer quantity', () => {
      expect(() => {
        OrderCalculator.calculateSubtotal(10, 2.5);
      }).toThrow('Quantity must be a positive integer');
    });

    it('should handle zero price', () => {
      const subtotal = OrderCalculator.calculateSubtotal(0, 5);
      expect(subtotal).toBe(0);
    });
  });

  describe('calculateTotal', () => {
    it('should calculate total correctly for multiple items', () => {
      const items = [
        { price: 10.50, quantity: 2 },
        { price: 5.25, quantity: 3 },
        { price: 20.00, quantity: 1 }
      ];

      const total = OrderCalculator.calculateTotal(items);
      
      // 10.50 * 2 = 21.00
      // 5.25 * 3 = 15.75
      // 20.00 * 1 = 20.00
      // Total = 56.75
      expect(total).toBe(56.75);
    });

    it('should handle single item', () => {
      const items = [
        { price: 15.99, quantity: 1 }
      ];

      const total = OrderCalculator.calculateTotal(items);
      expect(total).toBe(15.99);
    });

    it('should round total to 2 decimal places', () => {
      const items = [
        { price: 10.333, quantity: 1 },
        { price: 5.666, quantity: 1 }
      ];

      const total = OrderCalculator.calculateTotal(items);
      expect(total).toBe(15.99);
    });

    it('should throw error for empty items array', () => {
      expect(() => {
        OrderCalculator.calculateTotal([]);
      }).toThrow('Items array cannot be empty');
    });

    it('should throw error for non-array input', () => {
      expect(() => {
        OrderCalculator.calculateTotal(null);
      }).toThrow('Items must be an array');
    });

    it('should throw error for items with invalid price', () => {
      const items = [
        { price: 'invalid', quantity: 2 }
      ];

      expect(() => {
        OrderCalculator.calculateTotal(items);
      }).toThrow('Each item must have valid price and quantity');
    });

    it('should throw error for items with invalid quantity', () => {
      const items = [
        { price: 10, quantity: 'invalid' }
      ];

      expect(() => {
        OrderCalculator.calculateTotal(items);
      }).toThrow('Each item must have valid price and quantity');
    });

    it('should be deterministic (same input = same output)', () => {
      const items = [
        { price: 10.50, quantity: 2 },
        { price: 5.25, quantity: 3 }
      ];

      const total1 = OrderCalculator.calculateTotal(items);
      const total2 = OrderCalculator.calculateTotal(items);
      const total3 = OrderCalculator.calculateTotal(items);

      expect(total1).toBe(total2);
      expect(total2).toBe(total3);
      expect(total1).toBe(36.75);
    });
  });
});




describe('OrderCalculator', () => {
  describe('calculateSubtotal', () => {
    it('should calculate subtotal correctly for valid inputs', () => {
      const price = 10.50;
      const quantity = 3;
      const subtotal = OrderCalculator.calculateSubtotal(price, quantity);
      
      expect(subtotal).toBe(31.50);
    });

    it('should handle decimal prices correctly', () => {
      const price = 9.99;
      const quantity = 2;
      const subtotal = OrderCalculator.calculateSubtotal(price, quantity);
      
      expect(subtotal).toBe(19.98);
    });

    it('should round to 2 decimal places', () => {
      const price = 10.333;
      const quantity = 3;
      const subtotal = OrderCalculator.calculateSubtotal(price, quantity);
      
      // Should round to 2 decimal places
      expect(subtotal).toBe(30.99);
    });

    it('should throw error for negative price', () => {
      expect(() => {
        OrderCalculator.calculateSubtotal(-10, 2);
      }).toThrow('Price cannot be negative');
    });

    it('should throw error for zero quantity', () => {
      expect(() => {
        OrderCalculator.calculateSubtotal(10, 0);
      }).toThrow('Quantity must be a positive integer');
    });

    it('should throw error for negative quantity', () => {
      expect(() => {
        OrderCalculator.calculateSubtotal(10, -1);
      }).toThrow('Quantity must be a positive integer');
    });

    it('should throw error for non-integer quantity', () => {
      expect(() => {
        OrderCalculator.calculateSubtotal(10, 2.5);
      }).toThrow('Quantity must be a positive integer');
    });

    it('should handle zero price', () => {
      const subtotal = OrderCalculator.calculateSubtotal(0, 5);
      expect(subtotal).toBe(0);
    });
  });

  describe('calculateTotal', () => {
    it('should calculate total correctly for multiple items', () => {
      const items = [
        { price: 10.50, quantity: 2 },
        { price: 5.25, quantity: 3 },
        { price: 20.00, quantity: 1 }
      ];

      const total = OrderCalculator.calculateTotal(items);
      
      // 10.50 * 2 = 21.00
      // 5.25 * 3 = 15.75
      // 20.00 * 1 = 20.00
      // Total = 56.75
      expect(total).toBe(56.75);
    });

    it('should handle single item', () => {
      const items = [
        { price: 15.99, quantity: 1 }
      ];

      const total = OrderCalculator.calculateTotal(items);
      expect(total).toBe(15.99);
    });

    it('should round total to 2 decimal places', () => {
      const items = [
        { price: 10.333, quantity: 1 },
        { price: 5.666, quantity: 1 }
      ];

      const total = OrderCalculator.calculateTotal(items);
      expect(total).toBe(15.99);
    });

    it('should throw error for empty items array', () => {
      expect(() => {
        OrderCalculator.calculateTotal([]);
      }).toThrow('Items array cannot be empty');
    });

    it('should throw error for non-array input', () => {
      expect(() => {
        OrderCalculator.calculateTotal(null);
      }).toThrow('Items must be an array');
    });

    it('should throw error for items with invalid price', () => {
      const items = [
        { price: 'invalid', quantity: 2 }
      ];

      expect(() => {
        OrderCalculator.calculateTotal(items);
      }).toThrow('Each item must have valid price and quantity');
    });

    it('should throw error for items with invalid quantity', () => {
      const items = [
        { price: 10, quantity: 'invalid' }
      ];

      expect(() => {
        OrderCalculator.calculateTotal(items);
      }).toThrow('Each item must have valid price and quantity');
    });

    it('should be deterministic (same input = same output)', () => {
      const items = [
        { price: 10.50, quantity: 2 },
        { price: 5.25, quantity: 3 }
      ];

      const total1 = OrderCalculator.calculateTotal(items);
      const total2 = OrderCalculator.calculateTotal(items);
      const total3 = OrderCalculator.calculateTotal(items);

      expect(total1).toBe(total2);
      expect(total2).toBe(total3);
      expect(total1).toBe(36.75);
    });
  });
});




