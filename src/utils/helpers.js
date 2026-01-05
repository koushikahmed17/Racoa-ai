/**
 * General helper utilities
 */

/**
 * Remove sensitive fields from object
 * @param {Object} obj - Object to sanitize
 * @param {Array<string>} fields - Fields to remove
 * @returns {Object} Sanitized object
 */
const omitFields = (obj, fields = ['password']) => {
  if (!obj) return obj;
  
  const sanitized = { ...obj };
  fields.forEach(field => {
    delete sanitized[field];
  });
  
  return sanitized;
};

/**
 * Pick specific fields from object
 * @param {Object} obj - Source object
 * @param {Array<string>} fields - Fields to pick
 * @returns {Object} New object with selected fields
 */
const pickFields = (obj, fields) => {
  if (!obj) return obj;
  
  const result = {};
  fields.forEach(field => {
    if (obj.hasOwnProperty(field)) {
      result[field] = obj[field];
    }
  });
  
  return result;
};

/**
 * Check if value is empty (null, undefined, empty string, empty array, empty object)
 * @param {*} value - Value to check
 * @returns {boolean} True if empty
 */
const isEmpty = (value) => {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string' && value.trim() === '') return true;
  if (Array.isArray(value) && value.length === 0) return true;
  if (typeof value === 'object' && Object.keys(value).length === 0) return true;
  return false;
};

/**
 * Generate random string
 * @param {number} length - Length of string
 * @returns {string} Random string
 */
const generateRandomString = (length = 32) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

module.exports = {
  omitFields,
  pickFields,
  isEmpty,
  generateRandomString
};








