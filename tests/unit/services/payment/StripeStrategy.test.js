const StripeStrategy = require('../../../../src/services/payment/StripeStrategy');
const Order = require('../../../../src/core/entities/Order');

jest.mock('stripe');

describe('StripeStrategy', () => {
  let stripeStrategy;
  let mockStripe;

  beforeEach(() => {
    jest.clearAllMocks();
    stripeStrategy = new StripeStrategy();
    
    // Mock Stripe
    const Stripe = require('stripe');
    mockStripe = {
      paymentIntents: {
        create: jest.fn(),
        retrieve: jest.fn()
      }
    };
    Stripe.mockImplementation(() => mockStripe);
  });

  describe('initiatePayment', () => {
    it('should create payment intent successfully', async () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        totalAmount: 100.00,
        status: 'PENDING',
        items: []
      });

      const mockPaymentIntent = {
        id: 'pi_123456',
        client_secret: 'pi_123456_secret',
        status: 'requires_payment_method'
      };

      mockStripe.paymentIntents.create.mockResolvedValue(mockPaymentIntent);

      const result = await stripeStrategy.initiatePayment(order);

      expect(mockStripe.paymentIntents.create).toHaveBeenCalled();
      expect(result.transactionId).toBe('pi_123456');
      expect(result.clientSecret).toBe('pi_123456_secret');
      expect(result.status).toBe('requires_payment_method');
    });

    it('should throw error on payment intent creation failure', async () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        totalAmount: 100.00,
        status: 'PENDING',
        items: []
      });

      mockStripe.paymentIntents.create.mockRejectedValue(new Error('Stripe API error'));

      await expect(stripeStrategy.initiatePayment(order)).rejects.toThrow();
    });
  });

  describe('confirmPayment', () => {
    it('should confirm payment from payment intent object', async () => {
      const paymentIntent = {
        id: 'pi_123456',
        status: 'succeeded'
      };

      const result = await stripeStrategy.confirmPayment(paymentIntent);

      expect(result.transactionId).toBe('pi_123456');
      expect(result.status).toBe('SUCCESS');
    });

    it('should confirm payment from payment intent ID', async () => {
      const paymentIntent = {
        id: 'pi_123456',
        status: 'succeeded'
      };

      mockStripe.paymentIntents.retrieve.mockResolvedValue(paymentIntent);

      const result = await stripeStrategy.confirmPayment({ id: 'pi_123456' });

      expect(mockStripe.paymentIntents.retrieve).toHaveBeenCalledWith('pi_123456');
      expect(result.transactionId).toBe('pi_123456');
      expect(result.status).toBe('SUCCESS');
    });
  });

  describe('verifyPayment', () => {
    it('should verify successful payment', async () => {
      const paymentIntent = {
        id: 'pi_123456',
        status: 'succeeded'
      };

      mockStripe.paymentIntents.retrieve.mockResolvedValue(paymentIntent);

      const result = await stripeStrategy.verifyPayment('pi_123456');

      expect(result.transactionId).toBe('pi_123456');
      expect(result.status).toBe('SUCCESS');
    });

    it('should verify failed payment', async () => {
      const paymentIntent = {
        id: 'pi_123456',
        status: 'payment_failed'
      };

      mockStripe.paymentIntents.retrieve.mockResolvedValue(paymentIntent);

      const result = await stripeStrategy.verifyPayment('pi_123456');

      expect(result.status).toBe('FAILED');
    });
  });
});



const Order = require('../../../../src/core/entities/Order');

jest.mock('stripe');

describe('StripeStrategy', () => {
  let stripeStrategy;
  let mockStripe;

  beforeEach(() => {
    jest.clearAllMocks();
    stripeStrategy = new StripeStrategy();
    
    // Mock Stripe
    const Stripe = require('stripe');
    mockStripe = {
      paymentIntents: {
        create: jest.fn(),
        retrieve: jest.fn()
      }
    };
    Stripe.mockImplementation(() => mockStripe);
  });

  describe('initiatePayment', () => {
    it('should create payment intent successfully', async () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        totalAmount: 100.00,
        status: 'PENDING',
        items: []
      });

      const mockPaymentIntent = {
        id: 'pi_123456',
        client_secret: 'pi_123456_secret',
        status: 'requires_payment_method'
      };

      mockStripe.paymentIntents.create.mockResolvedValue(mockPaymentIntent);

      const result = await stripeStrategy.initiatePayment(order);

      expect(mockStripe.paymentIntents.create).toHaveBeenCalled();
      expect(result.transactionId).toBe('pi_123456');
      expect(result.clientSecret).toBe('pi_123456_secret');
      expect(result.status).toBe('requires_payment_method');
    });

    it('should throw error on payment intent creation failure', async () => {
      const order = new Order({
        id: 'order-123',
        userId: 'user-123',
        totalAmount: 100.00,
        status: 'PENDING',
        items: []
      });

      mockStripe.paymentIntents.create.mockRejectedValue(new Error('Stripe API error'));

      await expect(stripeStrategy.initiatePayment(order)).rejects.toThrow();
    });
  });

  describe('confirmPayment', () => {
    it('should confirm payment from payment intent object', async () => {
      const paymentIntent = {
        id: 'pi_123456',
        status: 'succeeded'
      };

      const result = await stripeStrategy.confirmPayment(paymentIntent);

      expect(result.transactionId).toBe('pi_123456');
      expect(result.status).toBe('SUCCESS');
    });

    it('should confirm payment from payment intent ID', async () => {
      const paymentIntent = {
        id: 'pi_123456',
        status: 'succeeded'
      };

      mockStripe.paymentIntents.retrieve.mockResolvedValue(paymentIntent);

      const result = await stripeStrategy.confirmPayment({ id: 'pi_123456' });

      expect(mockStripe.paymentIntents.retrieve).toHaveBeenCalledWith('pi_123456');
      expect(result.transactionId).toBe('pi_123456');
      expect(result.status).toBe('SUCCESS');
    });
  });

  describe('verifyPayment', () => {
    it('should verify successful payment', async () => {
      const paymentIntent = {
        id: 'pi_123456',
        status: 'succeeded'
      };

      mockStripe.paymentIntents.retrieve.mockResolvedValue(paymentIntent);

      const result = await stripeStrategy.verifyPayment('pi_123456');

      expect(result.transactionId).toBe('pi_123456');
      expect(result.status).toBe('SUCCESS');
    });

    it('should verify failed payment', async () => {
      const paymentIntent = {
        id: 'pi_123456',
        status: 'payment_failed'
      };

      mockStripe.paymentIntents.retrieve.mockResolvedValue(paymentIntent);

      const result = await stripeStrategy.verifyPayment('pi_123456');

      expect(result.status).toBe('FAILED');
    });
  });
});




