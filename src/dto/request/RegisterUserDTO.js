/**
 * Register User DTO
 * Data Transfer Object for user registration
 */
class RegisterUserDTO {
  constructor({ name, email, password }) {
    this.name = name;
    this.email = email;
    this.password = password;
  }

  /**
   * Create DTO from request body
   * @param {Object} body - Request body
   * @returns {RegisterUserDTO} DTO instance
   */
  static fromRequest(body) {
    return new RegisterUserDTO({
      name: body.name,
      email: body.email,
      password: body.password
    });
  }

  /**
   * Validate DTO
   * @returns {Array<string>} Array of validation errors
   */
  validate() {
    const errors = [];

    if (!this.name || this.name.trim().length === 0) {
      errors.push('Name is required');
    }

    if (!this.email || this.email.trim().length === 0) {
      errors.push('Email is required');
    }

    if (!this.password || this.password.length === 0) {
      errors.push('Password is required');
    }

    return errors;
  }

  /**
   * Convert DTO to plain object
   * @returns {Object} Plain object
   */
  toObject() {
    return {
      name: this.name?.trim(),
      email: this.email?.toLowerCase().trim(),
      password: this.password
    };
  }
}

module.exports = RegisterUserDTO;








