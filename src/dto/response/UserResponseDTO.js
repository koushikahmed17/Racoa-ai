/**
 * User Response DTO
 * Data Transfer Object for user responses (excludes sensitive data)
 */
class UserResponseDTO {
  constructor({ id, name, email, role, createdAt, updatedAt }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.role = role;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  /**
   * Create DTO from User entity
   * @param {User} user - User entity
   * @returns {UserResponseDTO} DTO instance
   */
  static fromEntity(user) {
    return new UserResponseDTO({
      id: user.id,
      name: user.name,
      email: user.getEmail(),
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    });
  }

  /**
   * Create DTO from plain object
   * @param {Object} user - User object
   * @returns {UserResponseDTO} DTO instance
   */
  static fromObject(user) {
    return new UserResponseDTO({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    });
  }

  /**
   * Convert DTO to plain object
   * @returns {Object} Plain object
   */
  toObject() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = UserResponseDTO;








