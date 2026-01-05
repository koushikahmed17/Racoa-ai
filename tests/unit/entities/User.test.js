const User = require('../../../src/core/entities/User');

describe('User Entity', () => {
  describe('Constructor', () => {
    it('should create a user with valid data', () => {
      const userData = {
        id: '123',
        name: 'John Doe',
        email: 'john@example.com',
        password: 'hashedpassword',
        role: 'USER',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const user = new User(userData);

      expect(user.id).toBe(userData.id);
      expect(user.name).toBe(userData.name);
      expect(user.role).toBe(userData.role);
    });

    it('should default role to USER if not provided', () => {
      const userData = {
        id: '123',
        name: 'John Doe',
        email: 'john@example.com',
        password: 'hashedpassword'
      };

      const user = new User(userData);

      expect(user.role).toBe('USER');
    });
  });

  describe('isAdmin', () => {
    it('should return true for admin user', () => {
      const user = new User({
        id: '123',
        name: 'Admin',
        email: 'admin@example.com',
        password: 'pass',
        role: 'ADMIN'
      });

      expect(user.isAdmin()).toBe(true);
    });

    it('should return false for regular user', () => {
      const user = new User({
        id: '123',
        name: 'User',
        email: 'user@example.com',
        password: 'pass',
        role: 'USER'
      });

      expect(user.isAdmin()).toBe(false);
    });
  });

  describe('canAccessUserResource', () => {
    it('should allow admin to access any resource', () => {
      const admin = new User({
        id: '123',
        name: 'Admin',
        email: 'admin@example.com',
        password: 'pass',
        role: 'ADMIN'
      });

      expect(admin.canAccessUserResource('456')).toBe(true);
    });

    it('should allow user to access their own resource', () => {
      const user = new User({
        id: '123',
        name: 'User',
        email: 'user@example.com',
        password: 'pass',
        role: 'USER'
      });

      expect(user.canAccessUserResource('123')).toBe(true);
    });

    it('should not allow user to access other user resource', () => {
      const user = new User({
        id: '123',
        name: 'User',
        email: 'user@example.com',
        password: 'pass',
        role: 'USER'
      });

      expect(user.canAccessUserResource('456')).toBe(false);
    });
  });

  describe('toJSON', () => {
    it('should return user object without password', () => {
      const user = new User({
        id: '123',
        name: 'John Doe',
        email: 'john@example.com',
        password: 'hashedpassword',
        role: 'USER',
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const json = user.toJSON();

      expect(json).toHaveProperty('id');
      expect(json).toHaveProperty('name');
      expect(json).toHaveProperty('email');
      expect(json).toHaveProperty('role');
      expect(json).not.toHaveProperty('password');
    });
  });
});








