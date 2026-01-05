/**
 * Test fixtures for users
 */

const validUser = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'John Doe',
  email: 'john@example.com',
  password: 'password123',
  role: 'USER',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01')
};

const adminUser = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  name: 'Admin User',
  email: 'admin@example.com',
  password: 'adminpass123',
  role: 'ADMIN',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01')
};

const usersArray = [
  validUser,
  adminUser,
  {
    id: '550e8400-e29b-41d4-a716-446655440002',
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'password123',
    role: 'USER',
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02')
  }
];

module.exports = {
  validUser,
  adminUser,
  usersArray
};








