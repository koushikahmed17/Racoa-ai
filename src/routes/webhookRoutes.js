const express = require('express');
const router = express.Router();
const { stripeWebhookHandler, bkashWebhookHandler } = require('../controllers/webhookController');

// Stripe webhook requires raw body for signature verification
// We need to use express.raw() middleware for this route only
const expressRaw = express.raw({ type: 'application/json' });

/**
 * @route   POST /api/webhooks/stripe
 * @desc    Handle Stripe webhook events (test and live mode)
 * @access  Public (verified via signature)
 */
router.post(
  '/stripe',
  expressRaw,
  stripeWebhookHandler
);

/**
 * @route   POST /api/webhooks/bkash
 * @desc    Handle bKash webhook/callback (sandbox and live mode)
 * @access  Public (verified via payment ID)
 */
router.post(
  '/bkash',
  express.json(),
  bkashWebhookHandler
);

module.exports = router;


const { stripeWebhookHandler, bkashWebhookHandler } = require('../controllers/webhookController');

// Stripe webhook requires raw body for signature verification
// We need to use express.raw() middleware for this route only
const expressRaw = express.raw({ type: 'application/json' });

/**
 * @route   POST /api/webhooks/stripe
 * @desc    Handle Stripe webhook events (test and live mode)
 * @access  Public (verified via signature)
 */
router.post(
  '/stripe',
  expressRaw,
  stripeWebhookHandler
);

/**
 * @route   POST /api/webhooks/bkash
 * @desc    Handle bKash webhook/callback (sandbox and live mode)
 * @access  Public (verified via payment ID)
 */
router.post(
  '/bkash',
  express.json(),
  bkashWebhookHandler
);

module.exports = router;

