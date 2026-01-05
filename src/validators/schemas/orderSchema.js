const Joi = require('joi');

/**
 * Validation schema for order item
 */
const orderItemSchema = Joi.object({
  productId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Product ID must be a valid UUID',
      'any.required': 'Product ID is required'
    }),

  quantity: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      'number.integer': 'Quantity must be an integer',
      'number.positive': 'Quantity must be positive',
      'any.required': 'Quantity is required'
    })
});

/**
 * Validation schema for creating an order
 */
const createOrderSchema = Joi.object({
  items: Joi.array()
    .items(orderItemSchema)
    .min(1)
    .required()
    .messages({
      'array.min': 'Order must have at least one item',
      'any.required': 'Items are required'
    })
});

/**
 * Validation schema for order query parameters
 */
const orderQuerySchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      'number.min': 'Page must be at least 1',
      'number.integer': 'Page must be an integer'
    }),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(20)
    .messages({
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit must not exceed 100',
      'number.integer': 'Limit must be an integer'
    })
});

module.exports = {
  createOrderSchema,
  orderQuerySchema
};




/**
 * Validation schema for order item
 */
const orderItemSchema = Joi.object({
  productId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Product ID must be a valid UUID',
      'any.required': 'Product ID is required'
    }),

  quantity: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      'number.integer': 'Quantity must be an integer',
      'number.positive': 'Quantity must be positive',
      'any.required': 'Quantity is required'
    })
});

/**
 * Validation schema for creating an order
 */
const createOrderSchema = Joi.object({
  items: Joi.array()
    .items(orderItemSchema)
    .min(1)
    .required()
    .messages({
      'array.min': 'Order must have at least one item',
      'any.required': 'Items are required'
    })
});

/**
 * Validation schema for order query parameters
 */
const orderQuerySchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      'number.min': 'Page must be at least 1',
      'number.integer': 'Page must be an integer'
    }),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(20)
    .messages({
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit must not exceed 100',
      'number.integer': 'Limit must be an integer'
    })
});

module.exports = {
  createOrderSchema,
  orderQuerySchema
};




