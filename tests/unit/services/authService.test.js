const AuthService = require('../../../src/services/authService');
const UserRepository = require('../../../src/repositories/UserRepository');
const EncryptionUtil = require('../../../src/utils/encryption');
const JWTUtil = require('../../../src/utils/jwt');
const ApiError = require('../../../src/utils/apiError');

jest.mock('../../../src/repositories/UserRepository');
jest.mock('../../../src/utils/encryption');
jest.mock('../../../src/utils/jwt');

describe('AuthService', () => {
  let authService;
  let mockUserRepository;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();

    // Create service instance
    authService = new AuthService();
    mockUserRepository = authService.userRepository;
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      };

      const mockUser = {
        id: '123',
        ...userData,
        password: 'hashedpassword',
        role: 'USER',
        toJSON: jest.fn().mockReturnValue({
          id: '123',
          name: userData.name,
          email: userData.email,
          role: 'USER'
        })
      };

      mockUserRepository.findByEmail.mockResolvedValue(null);
      EncryptionUtil.hashPassword.mockResolvedValue('hashedpassword');
      mockUserRepository.createUser.mockResolvedValue(mockUser);
      JWTUtil.generateToken.mockReturnValue('mock-jwt-token');

      const result = await authService.register(userData);

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(userData.email);
      expect(EncryptionUtil.hashPassword).toHaveBeenCalledWith(userData.password);
      expect(mockUserRepository.createUser).toHaveBeenCalled();
      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('token');
      expect(result.token).toBe('mock-jwt-token');
    });

    it('should throw error if email already exists', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      };

      const existingUser = { id: '456', email: userData.email };
      mockUserRepository.findByEmail.mockResolvedValue(existingUser);

      await expect(authService.register(userData)).rejects.toThrow(ApiError);
    });
  });

  describe('login', () => {
    it('should login user successfully with valid credentials', async () => {
      const credentials = {
        email: 'john@example.com',
        password: 'password123'
      };

      const mockUser = {
        id: '123',
        email: credentials.email,
        password: 'hashedpassword',
        role: 'USER',
        toJSON: jest.fn().mockReturnValue({
          id: '123',
          email: credentials.email,
          role: 'USER'
        }),
        getEmail: jest.fn().mockReturnValue(credentials.email)
      };

      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      mockUserRepository.findById.mockResolvedValue(mockUser);
      EncryptionUtil.comparePassword.mockResolvedValue(true);
      JWTUtil.generateToken.mockReturnValue('mock-jwt-token');

      const result = await authService.login(credentials);

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(credentials.email);
      expect(EncryptionUtil.comparePassword).toHaveBeenCalled();
      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('token');
    });

    it('should throw error if user not found', async () => {
      const credentials = {
        email: 'nonexistent@example.com',
        password: 'password123'
      };

      mockUserRepository.findByEmail.mockResolvedValue(null);

      await expect(authService.login(credentials)).rejects.toThrow(ApiError);
    });

    it('should throw error if password is invalid', async () => {
      const credentials = {
        email: 'john@example.com',
        password: 'wrongpassword'
      };

      const mockUser = {
        id: '123',
        email: credentials.email,
        password: 'hashedpassword'
      };

      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      mockUserRepository.findById.mockResolvedValue(mockUser);
      EncryptionUtil.comparePassword.mockResolvedValue(false);

      await expect(authService.login(credentials)).rejects.toThrow(ApiError);
    });
  });
});








