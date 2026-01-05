const redisConfig = require('../../config/redis');
const logger = require('../../utils/logger');

/**
 * CacheService
 * Base Redis caching service with common operations
 * Implements graceful degradation when Redis is unavailable
 */
class CacheService {
  constructor() {
    this.client = null;
    this.enabled = false;
  }

  /**
   * Initialize cache service
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      this.client = redisConfig.getClient();
      this.enabled = redisConfig.isReady();
      
      if (this.enabled) {
        logger.info('CacheService: Initialized successfully');
      } else {
        logger.warn('CacheService: Redis not available, caching disabled');
      }
    } catch (error) {
      logger.error('CacheService initialization error:', error);
      this.enabled = false;
    }
  }

  /**
   * Check if caching is enabled
   * @returns {boolean} True if enabled
   */
  isEnabled() {
    return this.enabled && redisConfig.isReady();
  }

  /**
   * Get value from cache
   * @param {string} key - Cache key
   * @returns {Promise<any|null>} Cached value or null
   */
  async get(key) {
    if (!this.isEnabled()) {
      return null;
    }

    try {
      const value = await this.client.get(key);
      
      if (value) {
        logger.debug(`Cache HIT: ${key}`);
        return JSON.parse(value);
      }
      
      logger.debug(`Cache MISS: ${key}`);
      return null;
    } catch (error) {
      logger.error(`Cache get error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set value in cache
   * @param {string} key - Cache key
   * @param {any} value - Value to cache
   * @param {number} ttl - Time to live in seconds (default: 3600)
   * @returns {Promise<boolean>} True if successful
   */
  async set(key, value, ttl = 3600) {
    if (!this.isEnabled()) {
      return false;
    }

    try {
      const serialized = JSON.stringify(value);
      await this.client.setEx(key, ttl, serialized);
      logger.debug(`Cache SET: ${key} (TTL: ${ttl}s)`);
      return true;
    } catch (error) {
      logger.error(`Cache set error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Delete value from cache
   * @param {string} key - Cache key
   * @returns {Promise<boolean>} True if successful
   */
  async delete(key) {
    if (!this.isEnabled()) {
      return false;
    }

    try {
      await this.client.del(key);
      logger.debug(`Cache DELETE: ${key}`);
      return true;
    } catch (error) {
      logger.error(`Cache delete error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Delete multiple keys matching pattern
   * @param {string} pattern - Key pattern (e.g., "user:*")
   * @returns {Promise<number>} Number of keys deleted
   */
  async deletePattern(pattern) {
    if (!this.isEnabled()) {
      return 0;
    }

    try {
      let cursor = 0;
      let deletedCount = 0;

      do {
        // Scan for keys matching pattern
        const result = await this.client.scan(cursor, {
          MATCH: pattern,
          COUNT: 100
        });

        cursor = result.cursor;
        const keys = result.keys;

        if (keys.length > 0) {
          await this.client.del(keys);
          deletedCount += keys.length;
        }
      } while (cursor !== 0);

      logger.debug(`Cache DELETE PATTERN: ${pattern} (${deletedCount} keys)`);
      return deletedCount;
    } catch (error) {
      logger.error(`Cache delete pattern error for ${pattern}:`, error);
      return 0;
    }
  }

  /**
   * Check if key exists in cache
   * @param {string} key - Cache key
   * @returns {Promise<boolean>} True if exists
   */
  async exists(key) {
    if (!this.isEnabled()) {
      return false;
    }

    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error(`Cache exists error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Get multiple values from cache
   * @param {Array<string>} keys - Array of cache keys
   * @returns {Promise<Object>} Object with key-value pairs
   */
  async getMany(keys) {
    if (!this.isEnabled() || keys.length === 0) {
      return {};
    }

    try {
      const values = await this.client.mGet(keys);
      const result = {};

      keys.forEach((key, index) => {
        if (values[index]) {
          try {
            result[key] = JSON.parse(values[index]);
          } catch (parseError) {
            logger.error(`Parse error for key ${key}:`, parseError);
            result[key] = null;
          }
        }
      });

      return result;
    } catch (error) {
      logger.error('Cache getMany error:', error);
      return {};
    }
  }

  /**
   * Set multiple key-value pairs
   * @param {Object} entries - Object with key-value pairs
   * @param {number} ttl - Time to live in seconds
   * @returns {Promise<boolean>} True if successful
   */
  async setMany(entries, ttl = 3600) {
    if (!this.isEnabled()) {
      return false;
    }

    try {
      const pipeline = this.client.multi();

      for (const [key, value] of Object.entries(entries)) {
        const serialized = JSON.stringify(value);
        pipeline.setEx(key, ttl, serialized);
      }

      await pipeline.exec();
      logger.debug(`Cache SET MANY: ${Object.keys(entries).length} keys`);
      return true;
    } catch (error) {
      logger.error('Cache setMany error:', error);
      return false;
    }
  }

  /**
   * Increment numeric value
   * @param {string} key - Cache key
   * @param {number} amount - Amount to increment (default: 1)
   * @returns {Promise<number|null>} New value or null
   */
  async increment(key, amount = 1) {
    if (!this.isEnabled()) {
      return null;
    }

    try {
      const value = await this.client.incrBy(key, amount);
      return value;
    } catch (error) {
      logger.error(`Cache increment error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set expiration on existing key
   * @param {string} key - Cache key
   * @param {number} ttl - Time to live in seconds
   * @returns {Promise<boolean>} True if successful
   */
  async expire(key, ttl) {
    if (!this.isEnabled()) {
      return false;
    }

    try {
      await this.client.expire(key, ttl);
      return true;
    } catch (error) {
      logger.error(`Cache expire error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Get time to live for key
   * @param {string} key - Cache key
   * @returns {Promise<number>} TTL in seconds, -1 if no expiry, -2 if not exists
   */
  async getTTL(key) {
    if (!this.isEnabled()) {
      return -2;
    }

    try {
      return await this.client.ttl(key);
    } catch (error) {
      logger.error(`Cache getTTL error for key ${key}:`, error);
      return -2;
    }
  }

  /**
   * Clear all cache (use with caution)
   * @returns {Promise<boolean>} True if successful
   */
  async flush() {
    if (!this.isEnabled()) {
      return false;
    }

    try {
      await this.client.flushDb();
      logger.warn('Cache FLUSH: All keys deleted');
      return true;
    } catch (error) {
      logger.error('Cache flush error:', error);
      return false;
    }
  }

  /**
   * Get cache statistics
   * @returns {Promise<Object>} Cache stats
   */
  async getStats() {
    if (!this.isEnabled()) {
      return { enabled: false };
    }

    try {
      const info = await this.client.info('stats');
      const dbSize = await this.client.dbSize();

      return {
        enabled: true,
        totalKeys: dbSize,
        info: info
      };
    } catch (error) {
      logger.error('Cache getStats error:', error);
      return { enabled: false, error: error.message };
    }
  }
}

module.exports = CacheService;






