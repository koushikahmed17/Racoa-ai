const Joi = require('joi');
const PaymentProvider = require('../../constants/paymentProvider');

/**
 * Validation schema for initiating a payment
 */
const initiatePaymentSchema = Joi.object({
  orderId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Order ID must be a valid UUID',
      'any.required': 'Order ID is required'
    }),

  provider: Joi.string()
    .valid(PaymentProvider.STRIPE, PaymentProvider.BKASH)
    .required()
    .messages({
      'any.only': `Provider must be one of: ${PaymentProvider.STRIPE}, ${PaymentProvider.BKASH}`,
      'any.required': 'Payment provider is required'
    }),

  metadata: Joi.object()
    .default({})
    .messages({
      'object.base': 'Metadata must be an object'
    })
});

/**
 * Validation schema for payment query parameters
 */
const paymentQuerySchema = Joi.object({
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
  initiatePaymentSchema,
  paymentQuerySchema
};



const PaymentProvider = require('../../constants/paymentProvider');

/**
 * Validation schema for initiating a payment
 */
const initiatePaymentSchema = Joi.object({
  orderId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Order ID must be a valid UUID',
      'any.required': 'Order ID is required'
    }),

  provider: Joi.string()
    .valid(PaymentProvider.STRIPE, PaymentProvider.BKASH)
    .required()
    .messages({
      'any.only': `Provider must be one of: ${PaymentProvider.STRIPE}, ${PaymentProvider.BKASH}`,
      'any.required': 'Payment provider is required'
    }),

  metadata: Joi.object()
    .default({})
    .messages({
      'object.base': 'Metadata must be an object'
    })
});

/**
 * Validation schema for payment query parameters
 */
const paymentQuerySchema = Joi.object({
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
  initiatePaymentSchema,
  paymentQuerySchema
};




