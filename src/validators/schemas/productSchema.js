const Joi = require('joi');

/**
 * Validation schema for creating a product
 */
const createProductSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(200)
    .required()
    .messages({
      'string.min': 'Product name must be at least 2 characters long',
      'string.max': 'Product name must not exceed 200 characters',
      'any.required': 'Product name is required'
    }),

  description: Joi.string()
    .trim()
    .max(2000)
    .allow(null, '')
    .messages({
      'string.max': 'Description must not exceed 2000 characters'
    }),

  sku: Joi.string()
    .trim()
    .uppercase()
    .pattern(/^[A-Z0-9_-]+$/)
    .min(3)
    .max(50)
    .required()
    .messages({
      'string.pattern.base': 'SKU must contain only uppercase letters, numbers, hyphens, or underscores',
      'string.min': 'SKU must be at least 3 characters long',
      'string.max': 'SKU must not exceed 50 characters',
      'any.required': 'SKU is required'
    }),

  price: Joi.number()
    .positive()
    .precision(2)
    .max(9999999.99)
    .required()
    .messages({
      'number.positive': 'Price must be a positive number',
      'number.max': 'Price must not exceed 9,999,999.99',
      'any.required': 'Price is required'
    }),

  stock: Joi.number()
    .integer()
    .min(0)
    .max(999999)
    .default(0)
    .messages({
      'number.min': 'Stock cannot be negative',
      'number.max': 'Stock must not exceed 999,999',
      'number.integer': 'Stock must be an integer'
    }),

  status: Joi.string()
    .valid('ACTIVE', 'INACTIVE', 'OUT_OF_STOCK', 'DISCONTINUED', 'DRAFT')
    .default('DRAFT')
    .messages({
      'any.only': 'Status must be one of: ACTIVE, INACTIVE, OUT_OF_STOCK, DISCONTINUED, DRAFT'
    }),

  categoryId: Joi.string()
    .uuid()
    .allow(null)
    .messages({
      'string.guid': 'Category ID must be a valid UUID'
    }),

  images: Joi.array()
    .items(Joi.string().uri())
    .max(10)
    .default([])
    .messages({
      'array.max': 'Maximum 10 images allowed',
      'string.uri': 'Each image must be a valid URL'
    })
});

/**
 * Validation schema for updating a product
 */
const updateProductSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(200)
    .messages({
      'string.min': 'Product name must be at least 2 characters long',
      'string.max': 'Product name must not exceed 200 characters'
    }),

  description: Joi.string()
    .trim()
    .max(2000)
    .allow(null, '')
    .messages({
      'string.max': 'Description must not exceed 2000 characters'
    }),

  sku: Joi.string()
    .trim()
    .uppercase()
    .pattern(/^[A-Z0-9_-]+$/)
    .min(3)
    .max(50)
    .messages({
      'string.pattern.base': 'SKU must contain only uppercase letters, numbers, hyphens, or underscores',
      'string.min': 'SKU must be at least 3 characters long',
      'string.max': 'SKU must not exceed 50 characters'
    }),

  price: Joi.number()
    .positive()
    .precision(2)
    .max(9999999.99)
    .messages({
      'number.positive': 'Price must be a positive number',
      'number.max': 'Price must not exceed 9,999,999.99'
    }),

  stock: Joi.number()
    .integer()
    .min(0)
    .max(999999)
    .messages({
      'number.min': 'Stock cannot be negative',
      'number.max': 'Stock must not exceed 999,999',
      'number.integer': 'Stock must be an integer'
    }),

  status: Joi.string()
    .valid('ACTIVE', 'INACTIVE', 'OUT_OF_STOCK', 'DISCONTINUED', 'DRAFT')
    .messages({
      'any.only': 'Status must be one of: ACTIVE, INACTIVE, OUT_OF_STOCK, DISCONTINUED, DRAFT'
    }),

  categoryId: Joi.string()
    .uuid()
    .allow(null)
    .messages({
      'string.guid': 'Category ID must be a valid UUID'
    }),

  images: Joi.array()
    .items(Joi.string().uri())
    .max(10)
    .messages({
      'array.max': 'Maximum 10 images allowed',
      'string.uri': 'Each image must be a valid URL'
    })
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

/**
 * Validation schema for product query parameters
 */
const productQuerySchema = Joi.object({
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
    }),

  status: Joi.string()
    .valid('ACTIVE', 'INACTIVE', 'OUT_OF_STOCK', 'DISCONTINUED', 'DRAFT')
    .messages({
      'any.only': 'Status must be one of: ACTIVE, INACTIVE, OUT_OF_STOCK, DISCONTINUED, DRAFT'
    }),

  categoryId: Joi.string()
    .uuid()
    .messages({
      'string.guid': 'Category ID must be a valid UUID'
    }),

  search: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .messages({
      'string.min': 'Search query must be at least 2 characters',
      'string.max': 'Search query must not exceed 100 characters'
    }),

  sortBy: Joi.string()
    .valid('name', 'price', 'stock', 'createdAt', 'updatedAt')
    .default('createdAt')
    .messages({
      'any.only': 'Sort by must be one of: name, price, stock, createdAt, updatedAt'
    }),

  sortOrder: Joi.string()
    .valid('asc', 'desc')
    .default('desc')
    .messages({
      'any.only': 'Sort order must be either asc or desc'
    })
});

/**
 * Validation schema for recommendation query parameters
 */
const recommendationQuerySchema = Joi.object({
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
    }),

  sortBy: Joi.string()
    .valid('name', 'price', 'stock', 'createdAt')
    .default('createdAt')
    .messages({
      'any.only': 'Sort by must be one of: name, price, stock, createdAt'
    }),

  sortOrder: Joi.string()
    .valid('asc', 'desc')
    .default('desc')
    .messages({
      'any.only': 'Sort order must be either asc or desc'
    })
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
  recommendationQuerySchema
};






