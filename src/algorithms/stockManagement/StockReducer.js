/**
 * StockReducer
 * Safe stock reduction algorithms for order processing
 * 
 * This module provides pure, reusable stock management functions that:
 * - Validate stock availability before reduction
 * - Prevent negative stock
 * - Support transaction-based execution
 * - Are deterministic and testable
 * - Do not depend on database or external services
 */

/**
 * Validate stock availability for multiple products
 * Checks if all products have sufficient stock for the requested quantities
 * 
 * @param {Array<Object>} products - Array of products with stock and requested quantity
 * @param {number} products[].stock - Current stock level
 * @param {number} products[].quantity - Requested quantity
 * @param {string} products[].productId - Product ID (for error messages)
 * @param {string} products[].name} - Product name (for error messages)
 * @returns {Object} Validation result {isValid: boolean, errors: string[]}
 */
function validateStockAvailability(products) {
  const errors = [];

  if (!Array.isArray(products)) {
    return {
      isValid: false,
      errors: ['Products must be an array']
    };
  }

  if (products.length === 0) {
    return {
      isValid: false,
      errors: ['Products array cannot be empty']
    };
  }

  for (const product of products) {
    // Validate product structure
    if (typeof product.stock !== 'number' || typeof product.quantity !== 'number') {
      errors.push('Each product must have valid stock and quantity');
      continue;
    }

    // Check for negative stock
    if (product.stock < 0) {
      const productName = product.name || product.productId || 'Unknown';
      errors.push(`Product ${productName} has negative stock: ${product.stock}`);
      continue;
    }

    // Check for invalid quantity
    if (!Number.isInteger(product.quantity) || product.quantity <= 0) {
      const productName = product.name || product.productId || 'Unknown';
      errors.push(`Invalid quantity for product ${productName}: ${product.quantity}`);
      continue;
    }

    // Check stock availability
    if (product.stock < product.quantity) {
      const productName = product.name || product.productId || 'Unknown';
      errors.push(
        `Insufficient stock for product ${productName}. Available: ${product.stock}, Requested: ${product.quantity}`
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Calculate new stock levels after reduction
 * Returns the new stock values without modifying the original products
 * 
 * @param {Array<Object>} products - Array of products with stock and quantity
 * @param {number} products[].stock - Current stock level
 * @param {number} products[].quantity - Quantity to reduce
 * @returns {Array<Object>} Array of products with updated stock levels
 * @throws {Error} If stock is insufficient or validation fails
 */
function reduceStock(products) {
  // First validate stock availability
  const validation = validateStockAvailability(products);

  if (!validation.isValid) {
    throw new Error(`Stock reduction failed: ${validation.errors.join(', ')}`);
  }

  // Calculate new stock levels (pure function, doesn't mutate input)
  return products.map(product => ({
    ...product,
    newStock: product.stock - product.quantity
  }));
}

/**
 * Prepare stock reduction data for database update
 * Returns an array of update operations ready for Prisma transaction
 * 
 * @param {Array<Object>} products - Array of products with stock and quantity
 * @returns {Array<Object>} Array of update operations {productId, newStock}
 * @throws {Error} If stock is insufficient
 */
function prepareStockReduction(products) {
  const reducedProducts = reduceStock(products);

  return reducedProducts.map(product => ({
    productId: product.productId || product.id,
    newStock: product.newStock
  }));
}

module.exports = {
  validateStockAvailability,
  reduceStock,
  prepareStockReduction
};



 * StockReducer
 * Safe stock reduction algorithms for order processing
 * 
 * This module provides pure, reusable stock management functions that:
 * - Validate stock availability before reduction
 * - Prevent negative stock
 * - Support transaction-based execution
 * - Are deterministic and testable
 * - Do not depend on database or external services
 */

/**
 * Validate stock availability for multiple products
 * Checks if all products have sufficient stock for the requested quantities
 * 
 * @param {Array<Object>} products - Array of products with stock and requested quantity
 * @param {number} products[].stock - Current stock level
 * @param {number} products[].quantity - Requested quantity
 * @param {string} products[].productId - Product ID (for error messages)
 * @param {string} products[].name} - Product name (for error messages)
 * @returns {Object} Validation result {isValid: boolean, errors: string[]}
 */
function validateStockAvailability(products) {
  const errors = [];

  if (!Array.isArray(products)) {
    return {
      isValid: false,
      errors: ['Products must be an array']
    };
  }

  if (products.length === 0) {
    return {
      isValid: false,
      errors: ['Products array cannot be empty']
    };
  }

  for (const product of products) {
    // Validate product structure
    if (typeof product.stock !== 'number' || typeof product.quantity !== 'number') {
      errors.push('Each product must have valid stock and quantity');
      continue;
    }

    // Check for negative stock
    if (product.stock < 0) {
      const productName = product.name || product.productId || 'Unknown';
      errors.push(`Product ${productName} has negative stock: ${product.stock}`);
      continue;
    }

    // Check for invalid quantity
    if (!Number.isInteger(product.quantity) || product.quantity <= 0) {
      const productName = product.name || product.productId || 'Unknown';
      errors.push(`Invalid quantity for product ${productName}: ${product.quantity}`);
      continue;
    }

    // Check stock availability
    if (product.stock < product.quantity) {
      const productName = product.name || product.productId || 'Unknown';
      errors.push(
        `Insufficient stock for product ${productName}. Available: ${product.stock}, Requested: ${product.quantity}`
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Calculate new stock levels after reduction
 * Returns the new stock values without modifying the original products
 * 
 * @param {Array<Object>} products - Array of products with stock and quantity
 * @param {number} products[].stock - Current stock level
 * @param {number} products[].quantity - Quantity to reduce
 * @returns {Array<Object>} Array of products with updated stock levels
 * @throws {Error} If stock is insufficient or validation fails
 */
function reduceStock(products) {
  // First validate stock availability
  const validation = validateStockAvailability(products);

  if (!validation.isValid) {
    throw new Error(`Stock reduction failed: ${validation.errors.join(', ')}`);
  }

  // Calculate new stock levels (pure function, doesn't mutate input)
  return products.map(product => ({
    ...product,
    newStock: product.stock - product.quantity
  }));
}

/**
 * Prepare stock reduction data for database update
 * Returns an array of update operations ready for Prisma transaction
 * 
 * @param {Array<Object>} products - Array of products with stock and quantity
 * @returns {Array<Object>} Array of update operations {productId, newStock}
 * @throws {Error} If stock is insufficient
 */
function prepareStockReduction(products) {
  const reducedProducts = reduceStock(products);

  return reducedProducts.map(product => ({
    productId: product.productId || product.id,
    newStock: product.newStock
  }));
}

module.exports = {
  validateStockAvailability,
  reduceStock,
  prepareStockReduction
};




