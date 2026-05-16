const authController = require('../controllers/auth.controller');
const authService = require('../services/auth.service');

// Mock the auth service
jest.mock('../services/auth.service');

describe('Auth Controller', () => {
  let req, res;

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should return 400 if name is missing', async () => {
      req.body = { email: 'test@test.com', password: 'password' };
      await authController.register(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'name, email, and password are required' });
    });

    it('should return 400 if email is missing', async () => {
      req.body = { name: 'Test', password: 'password' };
      await authController.register(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'name, email, and password are required' });
    });

    it('should return 400 if password is missing', async () => {
      req.body = { name: 'Test', email: 'test@test.com' };
      await authController.register(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'name, email, and password are required' });
    });

    it('should return 201 and user data on success', async () => {
      const userData = { name: 'Test', email: 'test@test.com', password: 'password' };
      req.body = userData;
      const mockResult = { id: 1, name: 'Test', email: 'test@test.com' };
      authService.register.mockResolvedValue(mockResult);

      await authController.register(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: 'User registered successfully',
        user: mockResult,
      });
    });

    it('should handle service errors', async () => {
      req.body = { name: 'Test', email: 'test@test.com', password: 'password' };
      const error = new Error('Email already in use');
      error.status = 409;
      authService.register.mockRejectedValue(error);

      await authController.register(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({ message: 'Email already in use' });
    });
  });

  describe('login', () => {
    it('should return 400 if email or password is missing', async () => {
      req.body = { email: 'test@test.com' };
      await authController.login(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'email and password are required' });
    });

    it('should return 200 and token on success', async () => {
      req.body = { email: 'test@test.com', password: 'password' };
      const mockResult = { token: 'mock-token', user: { id: 1, email: 'test@test.com' } };
      authService.login.mockResolvedValue(mockResult);

      await authController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockResult);
    });

    it('should handle invalid credentials error', async () => {
      req.body = { email: 'test@test.com', password: 'wrong' };
      const error = new Error('Invalid email or password');
      error.status = 401;
      authService.login.mockRejectedValue(error);

      await authController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: 'Invalid email or password' });
    });
  });
});
