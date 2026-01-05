const { registerSchema, loginSchema } = require('./schemas/authSchema');
const { 
  createProductSchema, 
  updateProductSchema, 
  productQuerySchema,
  recommendationQuerySchema 
} = require('./schemas/productSchema');
const {
  createOrderSchema,
  orderQuerySchema
} = require('./schemas/orderSchema');
const {
  initiatePaymentSchema,
  paymentQuerySchema
} = require('./schemas/paymentSchema');

module.exports = {
  // Auth validators
  registerSchema,
  loginSchema,
  
  // Product validators
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
  recommendationQuerySchema,
  
  // Order validators
  createOrderSchema,
  orderQuerySchema,
  
  // Payment validators
  initiatePaymentSchema,
  paymentQuerySchema
};




  createProductSchema, 
  updateProductSchema, 
  productQuerySchema,
  recommendationQuerySchema 
} = require('./schemas/productSchema');
const {
  createOrderSchema,
  orderQuerySchema
} = require('./schemas/orderSchema');
const {
  initiatePaymentSchema,
  paymentQuerySchema
} = require('./schemas/paymentSchema');

module.exports = {
  // Auth validators
  registerSchema,
  loginSchema,
  
  // Product validators
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
  recommendationQuerySchema,
  
  // Order validators
  createOrderSchema,
  orderQuerySchema,
  
  // Payment validators
  initiatePaymentSchema,
  paymentQuerySchema
};



