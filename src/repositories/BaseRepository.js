/**
 * Base Repository
 * Provides common database operations for all repositories
 */
class BaseRepository {
  constructor(prisma, model) {
    this.prisma = prisma;
    this.model = model;
  }

  /**
   * Find record by ID
   * @param {string} id - Record ID
   * @param {Object} options - Query options (select, include)
   * @returns {Promise<Object|null>} Record or null
   */
  async findById(id, options = {}) {
    return await this.model.findUnique({
      where: { id },
      ...options
    });
  }

  /**
   * Find all records
   * @param {Object} options - Query options (where, select, include, orderBy, skip, take)
   * @returns {Promise<Array>} Array of records
   */
  async findAll(options = {}) {
    return await this.model.findMany(options);
  }

  /**
   * Find one record by criteria
   * @param {Object} where - Where clause
   * @param {Object} options - Query options (select, include)
   * @returns {Promise<Object|null>} Record or null
   */
  async findOne(where, options = {}) {
    return await this.model.findFirst({
      where,
      ...options
    });
  }

  /**
   * Create a new record
   * @param {Object} data - Record data
   * @param {Object} options - Query options (select, include)
   * @returns {Promise<Object>} Created record
   */
  async create(data, options = {}) {
    return await this.model.create({
      data,
      ...options
    });
  }

  /**
   * Update a record by ID
   * @param {string} id - Record ID
   * @param {Object} data - Update data
   * @param {Object} options - Query options (select, include)
   * @returns {Promise<Object>} Updated record
   */
  async update(id, data, options = {}) {
    return await this.model.update({
      where: { id },
      data,
      ...options
    });
  }

  /**
   * Delete a record by ID
   * @param {string} id - Record ID
   * @returns {Promise<Object>} Deleted record
   */
  async delete(id) {
    return await this.model.delete({
      where: { id }
    });
  }

  /**
   * Count records
   * @param {Object} where - Where clause
   * @returns {Promise<number>} Count
   */
  async count(where = {}) {
    return await this.model.count({ where });
  }

  /**
   * Check if record exists
   * @param {Object} where - Where clause
   * @returns {Promise<boolean>} True if exists
   */
  async exists(where) {
    const count = await this.count(where);
    return count > 0;
  }
}

module.exports = BaseRepository;








