/**
 * OrderCalculator
 * Deterministic calculation algorithms for order pricing
 * 
 * This module provides pure, reusable calculation functions that:
 * - Are deterministic (same input = same output)
 * - Do not depend on database or external services
 * - Can be easily unit tested
 * - Are reusable across different parts of the application
 */

/**
 * Calculate subtotal for a single order item
 * Subtotal = product price × quantity
 * 
 * @param {number} price - Product price (must be >= 0)
 * @param {number} quantity - Quantity (must be > 0)
 * @returns {number} Subtotal amount (rounded to 2 decimal places)
 * @throws {Error} If price is negative or quantity is invalid
 */
function calculateSubtotal(price, quantity) {
  // Validate inputs
  if (price < 0) {
    throw new Error('Price cannot be negative');
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('Quantity must be a positive integer');
  }

  // Calculate subtotal
  const subtotal = price * quantity;

  // Round to 2 decimal places to avoid floating point precision issues
  return Math.round(subtotal * 100) / 100;
}

/**
 * Calculate total amount for an order from multiple items
 * Total = sum of all item subtotals
 * 
 * @param {Array<Object>} items - Array of order items with price and quantity
 * @param {number} items[].price - Product price
 * @param {number} items[].quantity - Quantity
 * @returns {number} Total amount (rounded to 2 decimal places)
 * @throws {Error} If items array is empty or invalid
 */
function calculateTotal(items) {
  // Validate inputs
  if (!Array.isArray(items)) {
    throw new Error('Items must be an array');
  }

  if (items.length === 0) {
    throw new Error('Items array cannot be empty');
  }

  // Calculate total by summing all subtotals
  let total = 0;

  for (const item of items) {
    if (typeof item.price !== 'number' || typeof item.quantity !== 'number') {
      throw new Error('Each item must have valid price and quantity');
    }

    const subtotal = calculateSubtotal(item.price, item.quantity);
    total += subtotal;
  }

  // Round to 2 decimal places
  return Math.round(total * 100) / 100;
}

module.exports = {
  calculateSubtotal,
  calculateTotal
};



 * OrderCalculator
 * Deterministic calculation algorithms for order pricing
 * 
 * This module provides pure, reusable calculation functions that:
 * - Are deterministic (same input = same output)
 * - Do not depend on database or external services
 * - Can be easily unit tested
 * - Are reusable across different parts of the application
 */

/**
 * Calculate subtotal for a single order item
 * Subtotal = product price × quantity
 * 
 * @param {number} price - Product price (must be >= 0)
 * @param {number} quantity - Quantity (must be > 0)
 * @returns {number} Subtotal amount (rounded to 2 decimal places)
 * @throws {Error} If price is negative or quantity is invalid
 */
function calculateSubtotal(price, quantity) {
  // Validate inputs
  if (price < 0) {
    throw new Error('Price cannot be negative');
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('Quantity must be a positive integer');
  }

  // Calculate subtotal
  const subtotal = price * quantity;

  // Round to 2 decimal places to avoid floating point precision issues
  return Math.round(subtotal * 100) / 100;
}

/**
 * Calculate total amount for an order from multiple items
 * Total = sum of all item subtotals
 * 
 * @param {Array<Object>} items - Array of order items with price and quantity
 * @param {number} items[].price - Product price
 * @param {number} items[].quantity - Quantity
 * @returns {number} Total amount (rounded to 2 decimal places)
 * @throws {Error} If items array is empty or invalid
 */
function calculateTotal(items) {
  // Validate inputs
  if (!Array.isArray(items)) {
    throw new Error('Items must be an array');
  }

  if (items.length === 0) {
    throw new Error('Items array cannot be empty');
  }

  // Calculate total by summing all subtotals
  let total = 0;

  for (const item of items) {
    if (typeof item.price !== 'number' || typeof item.quantity !== 'number') {
      throw new Error('Each item must have valid price and quantity');
    }

    const subtotal = calculateSubtotal(item.price, item.quantity);
    total += subtotal;
  }

  // Round to 2 decimal places
  return Math.round(total * 100) / 100;
}

module.exports = {
  calculateSubtotal,
  calculateTotal
};




