const { createClient } = require('redis');
const logger = require('../utils/logger');

/**
 * Redis Client Configuration
 * Provides connection to Redis for caching
 */
class RedisConfig {
  constructor() {
    this.client = null;
    this.isConnected = false;
    this.hasLoggedError = false;
    this.reconnectAttempts = 0;
  }

  /**
   * Initialize Redis connection
   * @returns {Promise<void>}
   */
  async connect() {
    try {
      this.client = createClient({
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        socket: {
          connectTimeout: 5000,
          reconnectStrategy: (retries) => {
            this.reconnectAttempts = retries;
            if (retries > 10) {
              if (!this.hasLoggedError) {
                logger.warn('Redis: Maximum reconnection attempts reached. Caching will be disabled.');
                this.hasLoggedError = true;
              }
              return new Error('Maximum reconnection attempts reached');
            }
            return Math.min(retries * 100, 3000);
          }
        }
      });

      this.client.on('error', (err) => {
        // Suppress ECONNREFUSED errors (Redis not running) - already logged once
        // Only log other unexpected errors
        if (!this.hasLoggedError) {
          if (err.code === 'ECONNREFUSED') {
            logger.warn('Redis: Connection refused. Caching will be disabled.');
          } else {
            logger.error('Redis Client Error:', err);
          }
          this.hasLoggedError = true;
        }
        this.isConnected = false;
      });

      this.client.on('connect', () => {
        if (!this.hasLoggedError) {
          logger.info('Redis: Connecting...');
        }
      });

      this.client.on('ready', () => {
        logger.info('Redis: Connected successfully');
        this.isConnected = true;
        this.hasLoggedError = false; // Reset on successful connection
        this.reconnectAttempts = 0;
      });

      this.client.on('end', () => {
        logger.info('Redis: Connection closed');
        this.isConnected = false;
      });

      await this.client.connect();
    } catch (error) {
      // Only log connection errors once
      if (!this.hasLoggedError) {
        logger.warn('Redis connection failed. Caching will be disabled:', error.message);
        this.hasLoggedError = true;
      }
      this.isConnected = false;
      // Don't throw - allow app to run without Redis
    }
  }

  /**
   * Get Redis client instance
   * @returns {Object|null} Redis client
   */
  getClient() {
    return this.client;
  }

  /**
   * Check if Redis is connected
   * @returns {boolean} Connection status
   */
  isReady() {
    return this.isConnected && this.client && this.client.isReady;
  }

  /**
   * Close Redis connection
   * @returns {Promise<void>}
   */
  async disconnect() {
    if (this.client) {
      await this.client.quit();
      this.isConnected = false;
      logger.info('Redis: Disconnected');
    }
  }
}

// Create singleton instance
const redisConfig = new RedisConfig();

module.exports = redisConfig;


