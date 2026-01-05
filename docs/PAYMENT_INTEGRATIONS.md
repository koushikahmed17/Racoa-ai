# Payment Integrations Documentation

## Overview

The payment system supports multiple payment providers using the Strategy Pattern:

- **Stripe** (Test + Live modes)
- **bKash** (Sandbox + Live modes)

Both providers support webhook handlers for real-time payment status updates.

---

## 🔵 Stripe Integration

### Modes Supported

1. **Test Mode** (Default)
   - Uses test API keys
   - For development and testing
   - Test cards: https://stripe.com/docs/testing

2. **Live Mode**
   - Uses live API keys
   - For production
   - Real payments processed

### Configuration

Set in `.env`:

```env
# Mode: 'test' or 'live'
STRIPE_MODE=test

# Test Mode (Development)
STRIPE_TEST_SECRET_KEY=sk_test_...
STRIPE_TEST_WEBHOOK_SECRET=whsec_...
STRIPE_TEST_PUBLISHABLE_KEY=pk_test_...

# Live Mode (Production)
STRIPE_LIVE_SECRET_KEY=sk_live_...
STRIPE_LIVE_WEBHOOK_SECRET=whsec_...
STRIPE_LIVE_PUBLISHABLE_KEY=pk_live_...
```

### Payment Flow

1. **Initiate Payment**
   - Creates Payment Intent
   - Returns `clientSecret` for frontend
   - Payment status: `PENDING`

2. **User Completes Payment**
   - Frontend uses Stripe.js to confirm payment
   - Payment processed on Stripe

3. **Webhook Notification**
   - Stripe sends webhook to `/api/webhooks/stripe`
   - Signature verified
   - Payment status updated automatically
   - Order status updated to `PAID`
   - Stock reduced

### Webhook Events Handled

- `payment_intent.succeeded` → Payment SUCCESS
- `payment_intent.payment_failed` → Payment FAILED
- `payment_intent.canceled` → Payment FAILED

### Webhook Setup

1. **Test Mode Webhook**:
   - Stripe Dashboard → Developers → Webhooks
   - Add endpoint: `https://your-domain.com/api/webhooks/stripe`
   - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copy webhook signing secret to `STRIPE_TEST_WEBHOOK_SECRET`

2. **Live Mode Webhook**:
   - Same process in live mode
   - Use live webhook secret for `STRIPE_LIVE_WEBHOOK_SECRET`

### Security

- ✅ Webhook signature verification
- ✅ Idempotent processing
- ✅ Error handling with logging

---

## 🟢 bKash Integration

### Modes Supported

1. **Sandbox Mode** (Default)
   - Uses sandbox credentials
   - For development and testing
   - URL: `https://tokenized.sandbox.bka.sh/v1.2.0-beta`

2. **Live Mode**
   - Uses live credentials
   - For production
   - URL: `https://tokenized.pay.bka.sh/v1.2.0-beta`

### Configuration

Set in `.env`:

```env
# Mode: 'sandbox' or 'live'
BKASH_MODE=sandbox

# Sandbox Mode (Development)
BKASH_SANDBOX_APP_KEY=your_sandbox_app_key
BKASH_SANDBOX_APP_SECRET=your_sandbox_app_secret
BKASH_SANDBOX_USERNAME=your_sandbox_username
BKASH_SANDBOX_PASSWORD=your_sandbox_password
BKASH_SANDBOX_BASE_URL=https://tokenized.sandbox.bka.sh/v1.2.0-beta

# Live Mode (Production)
BKASH_LIVE_APP_KEY=your_live_app_key
BKASH_LIVE_APP_SECRET=your_live_app_secret
BKASH_LIVE_USERNAME=your_live_username
BKASH_LIVE_PASSWORD=your_live_password
BKASH_LIVE_BASE_URL=https://tokenized.pay.bka.sh/v1.2.0-beta

# Webhook Callback URL
BKASH_CALLBACK_URL=https://your-domain.com/api/webhooks/bkash
```

### Payment Flow

1. **Initiate Payment**
   - Creates checkout payment
   - Returns `paymentUrl` for user redirect
   - Payment status: `PENDING`

2. **User Completes Payment**
   - User redirected to bKash payment page
   - User completes payment on bKash

3. **Webhook/Callback**
   - bKash redirects to `BKASH_CALLBACK_URL`
   - Payment status updated
   - Order status updated to `PAID`
   - Stock reduced

### Webhook Handler

- Endpoint: `POST /api/webhooks/bkash`
- Verifies payment ID exists
- Updates payment and order status
- Returns success response to bKash

### Security

- ✅ Payment ID verification
- ✅ Idempotent processing
- ✅ Error handling with logging

---

## 🔄 Switching Between Modes

### Stripe: Test → Live

1. Update `.env`:

   ```env
   STRIPE_MODE=live
   STRIPE_LIVE_SECRET_KEY=sk_live_...
   STRIPE_LIVE_WEBHOOK_SECRET=whsec_...
   ```

2. Restart server

3. Configure live webhook in Stripe Dashboard

### bKash: Sandbox → Live

1. Update `.env`:

   ```env
   BKASH_MODE=live
   BKASH_LIVE_APP_KEY=...
   BKASH_LIVE_APP_SECRET=...
   BKASH_LIVE_USERNAME=...
   BKASH_LIVE_PASSWORD=...
   ```

2. Update callback URL:

   ```env
   BKASH_CALLBACK_URL=https://your-production-domain.com/api/webhooks/bkash
   ```

3. Restart server

---

## 📋 API Endpoints

### Payment Endpoints

- `POST /api/payments/initiate` - Initiate payment
- `GET /api/payments/verify/:transactionId` - Verify payment status
- `GET /api/payments/:id` - Get payment details

### Webhook Endpoints

- `POST /api/webhooks/stripe` - Stripe webhook handler
- `POST /api/webhooks/bkash` - bKash webhook handler

---

## 🧪 Testing

### Stripe Test Mode

Use Stripe test cards:

- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- 3D Secure: `4000 0025 0000 3155`

### bKash Sandbox Mode

Use sandbox credentials provided by bKash for testing.

---

## 🔒 Security Best Practices

1. **Never commit API keys** to version control
2. **Use different keys** for test and live modes
3. **Verify webhook signatures** (Stripe)
4. **Validate payment IDs** (bKash)
5. **Log all payment events** for audit
6. **Use HTTPS** in production
7. **Monitor webhook failures**

---

## 📝 Implementation Files

- **Config**: `src/config/stripe.js`, `src/config/bkash.js`
- **Strategies**: `src/services/payment/StripeStrategy.js`, `src/services/payment/BkashStrategy.js`
- **Webhooks**: `src/controllers/webhookController.js`
- **Routes**: `src/routes/webhookRoutes.js`

---

## ✅ Features Implemented

- ✅ Stripe test mode support
- ✅ Stripe live mode support
- ✅ Stripe webhook handler with signature verification
- ✅ bKash sandbox mode support
- ✅ bKash live mode support
- ✅ bKash webhook handler
- ✅ Mode-based configuration
- ✅ Automatic mode switching
- ✅ Comprehensive error handling
- ✅ Idempotent webhook processing

## Overview

The payment system supports multiple payment providers using the Strategy Pattern:

- **Stripe** (Test + Live modes)
- **bKash** (Sandbox + Live modes)

Both providers support webhook handlers for real-time payment status updates.

---

## 🔵 Stripe Integration

### Modes Supported

1. **Test Mode** (Default)
   - Uses test API keys
   - For development and testing
   - Test cards: https://stripe.com/docs/testing

2. **Live Mode**
   - Uses live API keys
   - For production
   - Real payments processed

### Configuration

Set in `.env`:

```env
# Mode: 'test' or 'live'
STRIPE_MODE=test

# Test Mode (Development)
STRIPE_TEST_SECRET_KEY=sk_test_...
STRIPE_TEST_WEBHOOK_SECRET=whsec_...
STRIPE_TEST_PUBLISHABLE_KEY=pk_test_...

# Live Mode (Production)
STRIPE_LIVE_SECRET_KEY=sk_live_...
STRIPE_LIVE_WEBHOOK_SECRET=whsec_...
STRIPE_LIVE_PUBLISHABLE_KEY=pk_live_...
```

### Payment Flow

1. **Initiate Payment**
   - Creates Payment Intent
   - Returns `clientSecret` for frontend
   - Payment status: `PENDING`

2. **User Completes Payment**
   - Frontend uses Stripe.js to confirm payment
   - Payment processed on Stripe

3. **Webhook Notification**
   - Stripe sends webhook to `/api/webhooks/stripe`
   - Signature verified
   - Payment status updated automatically
   - Order status updated to `PAID`
   - Stock reduced

### Webhook Events Handled

- `payment_intent.succeeded` → Payment SUCCESS
- `payment_intent.payment_failed` → Payment FAILED
- `payment_intent.canceled` → Payment FAILED

### Webhook Setup

1. **Test Mode Webhook**:
   - Stripe Dashboard → Developers → Webhooks
   - Add endpoint: `https://your-domain.com/api/webhooks/stripe`
   - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copy webhook signing secret to `STRIPE_TEST_WEBHOOK_SECRET`

2. **Live Mode Webhook**:
   - Same process in live mode
   - Use live webhook secret for `STRIPE_LIVE_WEBHOOK_SECRET`

### Security

- ✅ Webhook signature verification
- ✅ Idempotent processing
- ✅ Error handling with logging

---

## 🟢 bKash Integration

### Modes Supported

1. **Sandbox Mode** (Default)
   - Uses sandbox credentials
   - For development and testing
   - URL: `https://tokenized.sandbox.bka.sh/v1.2.0-beta`

2. **Live Mode**
   - Uses live credentials
   - For production
   - URL: `https://tokenized.pay.bka.sh/v1.2.0-beta`

### Configuration

Set in `.env`:

```env
# Mode: 'sandbox' or 'live'
BKASH_MODE=sandbox

# Sandbox Mode (Development)
BKASH_SANDBOX_APP_KEY=your_sandbox_app_key
BKASH_SANDBOX_APP_SECRET=your_sandbox_app_secret
BKASH_SANDBOX_USERNAME=your_sandbox_username
BKASH_SANDBOX_PASSWORD=your_sandbox_password
BKASH_SANDBOX_BASE_URL=https://tokenized.sandbox.bka.sh/v1.2.0-beta

# Live Mode (Production)
BKASH_LIVE_APP_KEY=your_live_app_key
BKASH_LIVE_APP_SECRET=your_live_app_secret
BKASH_LIVE_USERNAME=your_live_username
BKASH_LIVE_PASSWORD=your_live_password
BKASH_LIVE_BASE_URL=https://tokenized.pay.bka.sh/v1.2.0-beta

# Webhook Callback URL
BKASH_CALLBACK_URL=https://your-domain.com/api/webhooks/bkash
```

### Payment Flow

1. **Initiate Payment**
   - Creates checkout payment
   - Returns `paymentUrl` for user redirect
   - Payment status: `PENDING`

2. **User Completes Payment**
   - User redirected to bKash payment page
   - User completes payment on bKash

3. **Webhook/Callback**
   - bKash redirects to `BKASH_CALLBACK_URL`
   - Payment status updated
   - Order status updated to `PAID`
   - Stock reduced

### Webhook Handler

- Endpoint: `POST /api/webhooks/bkash`
- Verifies payment ID exists
- Updates payment and order status
- Returns success response to bKash

### Security

- ✅ Payment ID verification
- ✅ Idempotent processing
- ✅ Error handling with logging

---

## 🔄 Switching Between Modes

### Stripe: Test → Live

1. Update `.env`:

   ```env
   STRIPE_MODE=live
   STRIPE_LIVE_SECRET_KEY=sk_live_...
   STRIPE_LIVE_WEBHOOK_SECRET=whsec_...
   ```

2. Restart server

3. Configure live webhook in Stripe Dashboard

### bKash: Sandbox → Live

1. Update `.env`:

   ```env
   BKASH_MODE=live
   BKASH_LIVE_APP_KEY=...
   BKASH_LIVE_APP_SECRET=...
   BKASH_LIVE_USERNAME=...
   BKASH_LIVE_PASSWORD=...
   ```

2. Update callback URL:

   ```env
   BKASH_CALLBACK_URL=https://your-production-domain.com/api/webhooks/bkash
   ```

3. Restart server

---

## 📋 API Endpoints

### Payment Endpoints

- `POST /api/payments/initiate` - Initiate payment
- `GET /api/payments/verify/:transactionId` - Verify payment status
- `GET /api/payments/:id` - Get payment details

### Webhook Endpoints

- `POST /api/webhooks/stripe` - Stripe webhook handler
- `POST /api/webhooks/bkash` - bKash webhook handler

---

## 🧪 Testing

### Stripe Test Mode

Use Stripe test cards:

- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- 3D Secure: `4000 0025 0000 3155`

### bKash Sandbox Mode

Use sandbox credentials provided by bKash for testing.

---

## 🔒 Security Best Practices

1. **Never commit API keys** to version control
2. **Use different keys** for test and live modes
3. **Verify webhook signatures** (Stripe)
4. **Validate payment IDs** (bKash)
5. **Log all payment events** for audit
6. **Use HTTPS** in production
7. **Monitor webhook failures**

---

## 📝 Implementation Files

- **Config**: `src/config/stripe.js`, `src/config/bkash.js`
- **Strategies**: `src/services/payment/StripeStrategy.js`, `src/services/payment/BkashStrategy.js`
- **Webhooks**: `src/controllers/webhookController.js`
- **Routes**: `src/routes/webhookRoutes.js`

---

## ✅ Features Implemented

- ✅ Stripe test mode support
- ✅ Stripe live mode support
- ✅ Stripe webhook handler with signature verification
- ✅ bKash sandbox mode support
- ✅ bKash live mode support
- ✅ bKash webhook handler
- ✅ Mode-based configuration
- ✅ Automatic mode switching
- ✅ Comprehensive error handling
- ✅ Idempotent webhook processing
