const PaymentService = require('../../../src/services/paymentService');
const PaymentRepository = require('../../../src/repositories/PaymentRepository');
const OrderRepository = require('../../../src/repositories/OrderRepository');
const PaymentFactory = require('../../../src/services/payment/PaymentFactory');
const Payment = require('../../../src/core/entities/Payment');
const Order = require('../../../src/core/entities/Order');
const ApiError = require('../../../src/utils/apiError');

jest.mock('../../../src/repositories/PaymentRepository');
jest.mock('../../../src/repositories/OrderRepository');
jest.mock('../../../src/services/orderService');
jest.mock('../../../src/services/payment/PaymentFactory');
jest.mock('../../../src/config/database', () => ({
  prisma: {
    $transaction: jest.fn((callback) => callback({}))
  }
}));

describe('PaymentService', () => {
  let paymentService;
  let mockPaymentRepository;
  let mockOrderRepository;
  let mockOrderService;

  beforeEach(() => {
    jest.clearAllMocks();
    paymentService = new PaymentService();
    mockPaymentRepository = paymentService.paymentRepository;
    mockOrderRepository = paymentService.orderRepository;
    mockOrderService = paymentService.orderService;
  });

  describe('initiatePayment', () => {
    const userId = 'user-123';
    const orderId = 'order-123';
    const provider = 'STRIPE';

    it('should initiate payment successfully', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId,
        totalAmount: 100.00,
        status: 'PENDING',
        items: []
      });

      const mockPayment = new Payment({
        id: 'payment-123',
        orderId,
        userId,
        provider: 'STRIPE',
        transactionId: 'pi_123456',
        status: 'PENDING'
      });

      const mockStrategy = {
        initiatePayment: jest.fn().mockResolvedValue({
          transactionId: 'pi_123456',
          clientSecret: 'pi_123456_secret',
          status: 'requires_payment_method',
          rawResponse: {}
        })
      };

      mockOrderRepository.findById.mockResolvedValue(mockOrder);
      mockPaymentRepository.findByOrderId.mockResolvedValue(null);
      PaymentFactory.createStrategy.mockReturnValue(mockStrategy);
      mockPaymentRepository.createPayment.mockResolvedValue(mockPayment);

      const result = await paymentService.initiatePayment(userId, orderId, provider);

      expect(mockOrderRepository.findById).toHaveBeenCalledWith(orderId);
      expect(mockStrategy.initiatePayment).toHaveBeenCalled();
      expect(result.payment).toBeInstanceOf(Payment);
      expect(result.providerData.transactionId).toBe('pi_123456');
    });

    it('should throw error if order not found', async () => {
      mockOrderRepository.findById.mockResolvedValue(null);

      await expect(
        paymentService.initiatePayment(userId, orderId, provider)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if user tries to pay for another user\'s order', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId: 'other-user-123',
        totalAmount: 100.00,
        status: 'PENDING',
        items: []
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);

      await expect(
        paymentService.initiatePayment(userId, orderId, provider)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if order is not pending', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId,
        totalAmount: 100.00,
        status: 'PAID',
        items: []
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);

      await expect(
        paymentService.initiatePayment(userId, orderId, provider)
      ).rejects.toThrow(ApiError);
    });
  });

  describe('handlePaymentSuccess', () => {
    const paymentId = 'payment-123';

    it('should handle payment success and update order status', async () => {
      const mockPayment = new Payment({
        id: paymentId,
        orderId: 'order-123',
        userId: 'user-123',
        provider: 'STRIPE',
        transactionId: 'pi_123456',
        status: 'PENDING'
      });

      const updatedPayment = new Payment({
        ...mockPayment,
        status: 'SUCCESS'
      });

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);
      mockPaymentRepository.updatePaymentStatus.mockResolvedValue(updatedPayment);
      mockOrderRepository.updateStatus.mockResolvedValue({});
      mockOrderService.reduceStockAfterPayment.mockResolvedValue();

      const result = await paymentService.handlePaymentSuccess(paymentId);

      expect(mockPaymentRepository.updatePaymentStatus).toHaveBeenCalled();
      expect(mockOrderRepository.updateStatus).toHaveBeenCalled();
      expect(mockOrderService.reduceStockAfterPayment).toHaveBeenCalled();
      expect(result.status).toBe('SUCCESS');
    });

    it('should be idempotent for already successful payments', async () => {
      const mockPayment = new Payment({
        id: paymentId,
        orderId: 'order-123',
        userId: 'user-123',
        provider: 'STRIPE',
        transactionId: 'pi_123456',
        status: 'SUCCESS'
      });

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);

      const result = await paymentService.handlePaymentSuccess(paymentId);

      expect(mockPaymentRepository.updatePaymentStatus).not.toHaveBeenCalled();
      expect(result.status).toBe('SUCCESS');
    });
  });

  describe('handlePaymentFailure', () => {
    const paymentId = 'payment-123';

    it('should handle payment failure', async () => {
      const mockPayment = new Payment({
        id: paymentId,
        orderId: 'order-123',
        userId: 'user-123',
        provider: 'STRIPE',
        transactionId: 'pi_123456',
        status: 'PENDING'
      });

      const updatedPayment = new Payment({
        ...mockPayment,
        status: 'FAILED'
      });

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);
      mockPaymentRepository.updatePaymentStatus.mockResolvedValue(updatedPayment);

      const result = await paymentService.handlePaymentFailure(paymentId);

      expect(mockPaymentRepository.updatePaymentStatus).toHaveBeenCalled();
      expect(result.status).toBe('FAILED');
    });
  });

  describe('verifyPaymentStatus', () => {
    const transactionId = 'pi_123456';

    it('should verify payment status with provider', async () => {
      const mockPayment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: 'STRIPE',
        transactionId,
        status: 'PENDING'
      });

      const mockStrategy = {
        verifyPayment: jest.fn().mockResolvedValue({
          transactionId,
          status: 'SUCCESS',
          rawResponse: {}
        })
      };

      mockPaymentRepository.findByTransactionId.mockResolvedValue(mockPayment);
      PaymentFactory.createStrategy.mockReturnValue(mockStrategy);
      mockPaymentRepository.updatePaymentStatus.mockResolvedValue(mockPayment);

      const result = await paymentService.verifyPaymentStatus(transactionId);

      expect(mockStrategy.verifyPayment).toHaveBeenCalledWith(transactionId);
      expect(result).toBeInstanceOf(Payment);
    });
  });
});



const PaymentRepository = require('../../../src/repositories/PaymentRepository');
const OrderRepository = require('../../../src/repositories/OrderRepository');
const PaymentFactory = require('../../../src/services/payment/PaymentFactory');
const Payment = require('../../../src/core/entities/Payment');
const Order = require('../../../src/core/entities/Order');
const ApiError = require('../../../src/utils/apiError');

jest.mock('../../../src/repositories/PaymentRepository');
jest.mock('../../../src/repositories/OrderRepository');
jest.mock('../../../src/services/orderService');
jest.mock('../../../src/services/payment/PaymentFactory');
jest.mock('../../../src/config/database', () => ({
  prisma: {
    $transaction: jest.fn((callback) => callback({}))
  }
}));

describe('PaymentService', () => {
  let paymentService;
  let mockPaymentRepository;
  let mockOrderRepository;
  let mockOrderService;

  beforeEach(() => {
    jest.clearAllMocks();
    paymentService = new PaymentService();
    mockPaymentRepository = paymentService.paymentRepository;
    mockOrderRepository = paymentService.orderRepository;
    mockOrderService = paymentService.orderService;
  });

  describe('initiatePayment', () => {
    const userId = 'user-123';
    const orderId = 'order-123';
    const provider = 'STRIPE';

    it('should initiate payment successfully', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId,
        totalAmount: 100.00,
        status: 'PENDING',
        items: []
      });

      const mockPayment = new Payment({
        id: 'payment-123',
        orderId,
        userId,
        provider: 'STRIPE',
        transactionId: 'pi_123456',
        status: 'PENDING'
      });

      const mockStrategy = {
        initiatePayment: jest.fn().mockResolvedValue({
          transactionId: 'pi_123456',
          clientSecret: 'pi_123456_secret',
          status: 'requires_payment_method',
          rawResponse: {}
        })
      };

      mockOrderRepository.findById.mockResolvedValue(mockOrder);
      mockPaymentRepository.findByOrderId.mockResolvedValue(null);
      PaymentFactory.createStrategy.mockReturnValue(mockStrategy);
      mockPaymentRepository.createPayment.mockResolvedValue(mockPayment);

      const result = await paymentService.initiatePayment(userId, orderId, provider);

      expect(mockOrderRepository.findById).toHaveBeenCalledWith(orderId);
      expect(mockStrategy.initiatePayment).toHaveBeenCalled();
      expect(result.payment).toBeInstanceOf(Payment);
      expect(result.providerData.transactionId).toBe('pi_123456');
    });

    it('should throw error if order not found', async () => {
      mockOrderRepository.findById.mockResolvedValue(null);

      await expect(
        paymentService.initiatePayment(userId, orderId, provider)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if user tries to pay for another user\'s order', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId: 'other-user-123',
        totalAmount: 100.00,
        status: 'PENDING',
        items: []
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);

      await expect(
        paymentService.initiatePayment(userId, orderId, provider)
      ).rejects.toThrow(ApiError);
    });

    it('should throw error if order is not pending', async () => {
      const mockOrder = new Order({
        id: orderId,
        userId,
        totalAmount: 100.00,
        status: 'PAID',
        items: []
      });

      mockOrderRepository.findById.mockResolvedValue(mockOrder);

      await expect(
        paymentService.initiatePayment(userId, orderId, provider)
      ).rejects.toThrow(ApiError);
    });
  });

  describe('handlePaymentSuccess', () => {
    const paymentId = 'payment-123';

    it('should handle payment success and update order status', async () => {
      const mockPayment = new Payment({
        id: paymentId,
        orderId: 'order-123',
        userId: 'user-123',
        provider: 'STRIPE',
        transactionId: 'pi_123456',
        status: 'PENDING'
      });

      const updatedPayment = new Payment({
        ...mockPayment,
        status: 'SUCCESS'
      });

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);
      mockPaymentRepository.updatePaymentStatus.mockResolvedValue(updatedPayment);
      mockOrderRepository.updateStatus.mockResolvedValue({});
      mockOrderService.reduceStockAfterPayment.mockResolvedValue();

      const result = await paymentService.handlePaymentSuccess(paymentId);

      expect(mockPaymentRepository.updatePaymentStatus).toHaveBeenCalled();
      expect(mockOrderRepository.updateStatus).toHaveBeenCalled();
      expect(mockOrderService.reduceStockAfterPayment).toHaveBeenCalled();
      expect(result.status).toBe('SUCCESS');
    });

    it('should be idempotent for already successful payments', async () => {
      const mockPayment = new Payment({
        id: paymentId,
        orderId: 'order-123',
        userId: 'user-123',
        provider: 'STRIPE',
        transactionId: 'pi_123456',
        status: 'SUCCESS'
      });

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);

      const result = await paymentService.handlePaymentSuccess(paymentId);

      expect(mockPaymentRepository.updatePaymentStatus).not.toHaveBeenCalled();
      expect(result.status).toBe('SUCCESS');
    });
  });

  describe('handlePaymentFailure', () => {
    const paymentId = 'payment-123';

    it('should handle payment failure', async () => {
      const mockPayment = new Payment({
        id: paymentId,
        orderId: 'order-123',
        userId: 'user-123',
        provider: 'STRIPE',
        transactionId: 'pi_123456',
        status: 'PENDING'
      });

      const updatedPayment = new Payment({
        ...mockPayment,
        status: 'FAILED'
      });

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);
      mockPaymentRepository.updatePaymentStatus.mockResolvedValue(updatedPayment);

      const result = await paymentService.handlePaymentFailure(paymentId);

      expect(mockPaymentRepository.updatePaymentStatus).toHaveBeenCalled();
      expect(result.status).toBe('FAILED');
    });
  });

  describe('verifyPaymentStatus', () => {
    const transactionId = 'pi_123456';

    it('should verify payment status with provider', async () => {
      const mockPayment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: 'STRIPE',
        transactionId,
        status: 'PENDING'
      });

      const mockStrategy = {
        verifyPayment: jest.fn().mockResolvedValue({
          transactionId,
          status: 'SUCCESS',
          rawResponse: {}
        })
      };

      mockPaymentRepository.findByTransactionId.mockResolvedValue(mockPayment);
      PaymentFactory.createStrategy.mockReturnValue(mockStrategy);
      mockPaymentRepository.updatePaymentStatus.mockResolvedValue(mockPayment);

      const result = await paymentService.verifyPaymentStatus(transactionId);

      expect(mockStrategy.verifyPayment).toHaveBeenCalledWith(transactionId);
      expect(result).toBeInstanceOf(Payment);
    });
  });
});




