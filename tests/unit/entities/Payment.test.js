const Payment = require('../../../src/core/entities/Payment');
const PaymentStatus = require('../../../src/constants/paymentStatus');
const PaymentProvider = require('../../../src/constants/paymentProvider');

describe('Payment Entity', () => {
  describe('Constructor', () => {
    it('should create a payment with valid data', () => {
      const paymentData = {
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE,
        transactionId: 'txn-123',
        status: PaymentStatus.PENDING,
        rawResponse: { payment_intent: 'pi_123' },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const payment = new Payment(paymentData);

      expect(payment.id).toBe(paymentData.id);
      expect(payment.orderId).toBe(paymentData.orderId);
      expect(payment.userId).toBe(paymentData.userId);
      expect(payment.provider).toBe(PaymentProvider.STRIPE);
      expect(payment.transactionId).toBe('txn-123');
      expect(payment.status).toBe(PaymentStatus.PENDING);
    });

    it('should default status to PENDING if not provided', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE
      });

      expect(payment.status).toBe(PaymentStatus.PENDING);
    });
  });

  describe('isPending', () => {
    it('should return true for pending payment', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE,
        status: PaymentStatus.PENDING
      });

      expect(payment.isPending()).toBe(true);
    });

    it('should return false for successful payment', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE,
        status: PaymentStatus.SUCCESS
      });

      expect(payment.isPending()).toBe(false);
    });
  });

  describe('isSuccess', () => {
    it('should return true for successful payment', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE,
        status: PaymentStatus.SUCCESS
      });

      expect(payment.isSuccess()).toBe(true);
    });

    it('should return false for pending payment', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE,
        status: PaymentStatus.PENDING
      });

      expect(payment.isSuccess()).toBe(false);
    });
  });

  describe('isFailed', () => {
    it('should return true for failed payment', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE,
        status: PaymentStatus.FAILED
      });

      expect(payment.isFailed()).toBe(true);
    });
  });

  describe('canRetry', () => {
    it('should return true for failed payment', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE,
        status: PaymentStatus.FAILED
      });

      expect(payment.canRetry()).toBe(true);
    });

    it('should return false for pending payment', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE,
        status: PaymentStatus.PENDING
      });

      expect(payment.canRetry()).toBe(false);
    });

    it('should return false for successful payment', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE,
        status: PaymentStatus.SUCCESS
      });

      expect(payment.canRetry()).toBe(false);
    });
  });

  describe('validate', () => {
    it('should return valid for complete payment', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE,
        status: PaymentStatus.PENDING
      });

      const validation = payment.validate();
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should return errors for missing orderId', () => {
      const payment = new Payment({
        id: 'payment-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE
      });

      const validation = payment.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Order ID is required');
    });

    it('should return errors for missing userId', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        provider: PaymentProvider.STRIPE
      });

      const validation = payment.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('User ID is required');
    });

    it('should return errors for missing provider', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123'
      });

      const validation = payment.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Payment provider is required');
    });

    it('should return errors for invalid provider', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: 'INVALID_PROVIDER'
      });

      const validation = payment.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors.some(err => err.includes('Invalid payment provider'))).toBe(true);
    });

    it('should return errors for invalid status', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE,
        status: 'INVALID_STATUS'
      });

      const validation = payment.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors.some(err => err.includes('Invalid payment status'))).toBe(true);
    });
  });

  describe('toObject', () => {
    it('should return payment object', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE,
        transactionId: 'txn-123',
        status: PaymentStatus.PENDING
      });

      const obj = payment.toObject();
      expect(obj).toHaveProperty('id');
      expect(obj).toHaveProperty('orderId');
      expect(obj).toHaveProperty('userId');
      expect(obj).toHaveProperty('provider');
      expect(obj).toHaveProperty('transactionId');
      expect(obj).toHaveProperty('status');
    });

    it('should include order info if order is set', () => {
      const payment = new Payment({
        id: 'payment-123',
        orderId: 'order-123',
        userId: 'user-123',
        provider: PaymentProvider.STRIPE,
        order: {
          id: 'order-123',
          getTotalAmount: () => 100,
          status: 'PENDING'
        }
      });

      const obj = payment.toObject();
      expect(obj.order).toBeDefined();
      expect(obj.order.id).toBe('order-123');
    });
  });
});

