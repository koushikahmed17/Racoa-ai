const Email = require('../valueObjects/Email');

/**
 * User Entity
 * Encapsulates user business logic
 */
class User {
  constructor({ id, name, email, password, role = 'USER', createdAt, updatedAt }) {
    this.id = id;
    this.name = name;
    this.email = email instanceof Email ? email : new Email(email);
    this.password = password;
    this.role = role;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  /**
   * Check if user is admin
   * @returns {boolean} True if user is admin
   */
  isAdmin() {
    return this.role === 'ADMIN';
  }

  /**
   * Check if user is regular user
   * @returns {boolean} True if user is regular user
   */
  isUser() {
    return this.role === 'USER';
  }

  /**
   * Check if this user can access resource owned by another user
   * @param {string} userId - Owner's user ID
   * @returns {boolean} True if can access
   */
  canAccessUserResource(userId) {
    // Admin can access all resources
    if (this.isAdmin()) {
      return true;
    }

    // User can only access their own resources
    return this.id === userId;
  }

  /**
   * Get email as string
   * @returns {string} Email address
   */
  getEmail() {
    return this.email.getValue();
  }

  /**
   * Get user full name
   * @returns {string} User name
   */
  getName() {
    return this.name;
  }

  /**
   * Convert to plain object (without password)
   * @returns {Object} Plain object representation
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.getEmail(),
      role: this.role,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  /**
   * Convert to plain object including password (for internal use)
   * @returns {Object} Plain object with password
   */
  toObject() {
    return {
      id: this.id,
      name: this.name,
      email: this.getEmail(),
      password: this.password,
      role: this.role,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = User;








