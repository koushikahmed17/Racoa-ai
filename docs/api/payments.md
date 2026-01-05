# Payments API Documentation

## Overview

The Payments API provides endpoints for initiating and managing payments. The system supports multiple payment providers (Stripe, bKash) using the Strategy Pattern.

**Base URL**: `/api/payments`

**Authentication**: Required (Bearer Token)

---

## Endpoints

### 1. Initiate Payment

Initiate a payment for an order using a selected payment provider.

**Endpoint**: `POST /api/payments/initiate`

**Access**: Private (Authenticated Users)

#### Request Body

```json
{
  "orderId": "order-uuid",
  "provider": "STRIPE",
  "metadata": {
    "customerEmail": "customer@example.com"
  }
}
```

#### Validation Rules

- `orderId`: Required, string, valid order UUID
- `provider`: Required, string, one of: `STRIPE`, `BKASH`
- `metadata`: Optional, object, provider-specific data

#### Business Rules

1. Order must belong to the authenticated user
2. Order must be in `PENDING` status
3. Payment cannot already exist for the order
4. Stock is NOT reduced until payment succeeds

#### Response (200 OK)

**Stripe Response:**

```json
{
  "success": true,
  "message": "Payment initiated successfully",
  "data": {
    "payment": {
      "id": "payment-uuid",
      "orderId": "order-uuid",
      "userId": "user-uuid",
      "provider": "STRIPE",
      "transactionId": "pi_1234567890",
      "status": "PENDING",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "providerData": {
      "transactionId": "pi_1234567890",
      "clientSecret": "pi_1234567890_secret_...",
      "status": "requires_payment_method"
    }
  }
}
```

**bKash Response:**

```json
{
  "success": true,
  "message": "Payment initiated successfully",
  "data": {
    "payment": {
      "id": "payment-uuid",
      "orderId": "order-uuid",
      "userId": "user-uuid",
      "provider": "BKASH",
      "transactionId": "TRX1234567890",
      "status": "PENDING",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "providerData": {
      "transactionId": "TRX1234567890",
      "paymentUrl": "https://tokenized.sandbox.bka.sh/v1.2.0-beta/checkout/payment/...",
      "status": "pending"
    }
  }
}
```

#### Error Responses

**400 Bad Request** - Validation error

```json
{
  "success": false,
  "message": "Validation error",
  "errors": ["Order ID is required", "Provider is required"]
}
```

**400 Bad Request** - Invalid provider

```json
{
  "success": false,
  "message": "Unsupported payment provider: INVALID_PROVIDER"
}
```

**400 Bad Request** - Order not pending

```json
{
  "success": false,
  "message": "Cannot pay for order with status: PAID"
}
```

**403 Forbidden** - Order belongs to another user

```json
{
  "success": false,
  "message": "You can only pay for your own orders"
}
```

**404 Not Found** - Order not found

```json
{
  "success": false,
  "message": "Order not found"
}
```

**409 Conflict** - Payment already exists

```json
{
  "success": false,
  "message": "Payment already exists for this order"
}
```

---

### 2. Verify Payment

Verify payment status with the payment provider.

**Endpoint**: `GET /api/payments/verify/:transactionId`

**Access**: Private (Authenticated Users - Own Payments Only)

#### Path Parameters

- `transactionId`: Payment provider transaction ID

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Payment verified successfully",
  "data": {
    "id": "payment-uuid",
    "orderId": "order-uuid",
    "userId": "user-uuid",
    "provider": "STRIPE",
    "transactionId": "pi_1234567890",
    "status": "SUCCESS",
    "rawResponse": {
      "id": "pi_1234567890",
      "status": "succeeded",
      "amount": 9999
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Error Responses

**400 Bad Request** - Missing transaction ID

```json
{
  "success": false,
  "message": "Transaction ID is required"
}
```

**403 Forbidden** - Payment belongs to another user

```json
{
  "success": false,
  "message": "You can only verify your own payments"
}
```

**404 Not Found** - Payment not found

```json
{
  "success": false,
  "message": "Payment not found"
}
```

---

### 3. Get Payment by ID

Get detailed information about a specific payment.

**Endpoint**: `GET /api/payments/:id`

**Access**: Private (Authenticated Users - Own Payments Only)

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Payment retrieved successfully",
  "data": {
    "id": "payment-uuid",
    "orderId": "order-uuid",
    "userId": "user-uuid",
    "provider": "STRIPE",
    "transactionId": "pi_1234567890",
    "status": "SUCCESS",
    "rawResponse": {
      "id": "pi_1234567890",
      "status": "succeeded",
      "amount": 9999,
      "currency": "usd"
    },
    "order": {
      "id": "order-uuid",
      "totalAmount": 99.99,
      "status": "PAID"
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Error Responses

**403 Forbidden** - Payment belongs to another user

```json
{
  "success": false,
  "message": "You can only access your own payments"
}
```

**404 Not Found** - Payment not found

```json
{
  "success": false,
  "message": "Payment not found"
}
```

---

## Payment Providers

### Stripe

**Provider Code**: `STRIPE`

**Flow**:

1. Create Payment Intent
2. Return `clientSecret` to frontend
3. Frontend uses Stripe.js to complete payment
4. Webhook updates payment status

**Test Mode**: Uses `STRIPE_TEST_SECRET_KEY`
**Live Mode**: Uses `STRIPE_LIVE_SECRET_KEY`

### bKash

**Provider Code**: `BKASH`

**Flow**:

1. Create checkout payment
2. Return `paymentUrl` for user redirect
3. User completes payment on bKash
4. Webhook updates payment status

**Sandbox Mode**: Uses `BKASH_SANDBOX_*` credentials
**Live Mode**: Uses `BKASH_LIVE_*` credentials

---

## Payment Status

| Status    | Description                            |
| --------- | -------------------------------------- |
| `PENDING` | Payment initiated, awaiting completion |
| `SUCCESS` | Payment completed successfully         |
| `FAILED`  | Payment failed or was canceled         |

---

## Payment Flow

### Complete Payment Flow

```
1. CREATE ORDER
   └─ Status: PENDING
   └─ Stock: Validated (not reduced)

2. INITIATE PAYMENT
   └─ Payment Status: PENDING
   └─ Order Status: PENDING
   └─ Stock: Still not reduced

3. USER COMPLETES PAYMENT
   └─ Stripe: Frontend confirms with Stripe.js
   └─ bKash: User redirected to bKash payment page

4. WEBHOOK RECEIVED
   └─ Payment Status: SUCCESS
   └─ Order Status: PAID
   └─ Stock: Reduced atomically
```

### Webhook Processing

Both Stripe and bKash send webhooks to update payment status:

- **Stripe**: `POST /api/webhooks/stripe`
- **bKash**: `POST /api/webhooks/bkash`

Webhooks are processed automatically and update:

1. Payment status
2. Order status
3. Stock (on success)

---

## Examples

### Initiate Stripe Payment

```bash
curl -X POST http://localhost:3000/api/payments/initiate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "order-uuid",
    "provider": "STRIPE",
    "metadata": {
      "customerEmail": "customer@example.com"
    }
  }'
```

### Initiate bKash Payment

```bash
curl -X POST http://localhost:3000/api/payments/initiate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "order-uuid",
    "provider": "BKASH"
  }'
```

### Verify Payment

```bash
curl -X GET http://localhost:3000/api/payments/verify/pi_1234567890 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Payment Details

```bash
curl -X GET http://localhost:3000/api/payments/payment-uuid \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Frontend Integration

### Stripe Integration

```javascript
// 1. Initiate payment
const response = await fetch('/api/payments/initiate', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    orderId: 'order-uuid',
    provider: 'STRIPE'
  })
});

const { providerData } = await response.json();

// 2. Use Stripe.js to confirm payment
const stripe = Stripe('pk_test_...');
const { error } = await stripe.confirmCardPayment(providerData.clientSecret, {
  payment_method: {
    card: cardElement
  }
});

// 3. Payment status updated via webhook
```

### bKash Integration

```javascript
// 1. Initiate payment
const response = await fetch('/api/payments/initiate', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    orderId: 'order-uuid',
    provider: 'BKASH'
  })
});

const { providerData } = await response.json();

// 2. Redirect user to payment URL
window.location.href = providerData.paymentUrl;

// 3. User completes payment on bKash
// 4. bKash redirects to callback URL
// 5. Payment status updated via webhook
```

---

## Error Codes

| Status Code | Description                                  |
| ----------- | -------------------------------------------- |
| 200         | Success                                      |
| 400         | Bad Request (validation error)               |
| 401         | Unauthorized (missing/invalid token)         |
| 403         | Forbidden (accessing another user's payment) |
| 404         | Not Found                                    |
| 409         | Conflict (payment already exists)            |
| 500         | Internal Server Error                        |

---

## Security

1. **User Isolation**: Users can only access their own payments
2. **Order Validation**: Payments can only be created for user's own orders
3. **Status Validation**: Business rules prevent invalid status transitions
4. **Webhook Verification**: Stripe webhooks verify signatures
5. **Idempotent Processing**: Webhooks are processed idempotently

---

## Related Documentation

- [Orders API](./orders.md) - Create orders before payment
- [Payment Integrations](../PAYMENT_INTEGRATIONS.md) - Detailed integration guide
- [Webhooks](./webhooks.md) - Webhook handling documentation

---

## Testing

### Test Mode (Stripe)

Use Stripe test cards:

- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- 3D Secure: `4000 0025 0000 3155`

### Sandbox Mode (bKash)

Use bKash sandbox credentials provided by bKash.

---

## Configuration

Payment providers are configured via environment variables:

```env
# Stripe
STRIPE_MODE=test
STRIPE_TEST_SECRET_KEY=sk_test_...
STRIPE_TEST_WEBHOOK_SECRET=whsec_...

# bKash
BKASH_MODE=sandbox
BKASH_SANDBOX_APP_KEY=...
BKASH_SANDBOX_APP_SECRET=...
```

See [Payment Integrations](../PAYMENT_INTEGRATIONS.md) for complete configuration guide.



## Overview

The Payments API provides endpoints for initiating and managing payments. The system supports multiple payment providers (Stripe, bKash) using the Strategy Pattern.

**Base URL**: `/api/payments`

**Authentication**: Required (Bearer Token)

---

## Endpoints

### 1. Initiate Payment

Initiate a payment for an order using a selected payment provider.

**Endpoint**: `POST /api/payments/initiate`

**Access**: Private (Authenticated Users)

#### Request Body

```json
{
  "orderId": "order-uuid",
  "provider": "STRIPE",
  "metadata": {
    "customerEmail": "customer@example.com"
  }
}
```

#### Validation Rules

- `orderId`: Required, string, valid order UUID
- `provider`: Required, string, one of: `STRIPE`, `BKASH`
- `metadata`: Optional, object, provider-specific data

#### Business Rules

1. Order must belong to the authenticated user
2. Order must be in `PENDING` status
3. Payment cannot already exist for the order
4. Stock is NOT reduced until payment succeeds

#### Response (200 OK)

**Stripe Response:**

```json
{
  "success": true,
  "message": "Payment initiated successfully",
  "data": {
    "payment": {
      "id": "payment-uuid",
      "orderId": "order-uuid",
      "userId": "user-uuid",
      "provider": "STRIPE",
      "transactionId": "pi_1234567890",
      "status": "PENDING",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "providerData": {
      "transactionId": "pi_1234567890",
      "clientSecret": "pi_1234567890_secret_...",
      "status": "requires_payment_method"
    }
  }
}
```

**bKash Response:**

```json
{
  "success": true,
  "message": "Payment initiated successfully",
  "data": {
    "payment": {
      "id": "payment-uuid",
      "orderId": "order-uuid",
      "userId": "user-uuid",
      "provider": "BKASH",
      "transactionId": "TRX1234567890",
      "status": "PENDING",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "providerData": {
      "transactionId": "TRX1234567890",
      "paymentUrl": "https://tokenized.sandbox.bka.sh/v1.2.0-beta/checkout/payment/...",
      "status": "pending"
    }
  }
}
```

#### Error Responses

**400 Bad Request** - Validation error

```json
{
  "success": false,
  "message": "Validation error",
  "errors": ["Order ID is required", "Provider is required"]
}
```

**400 Bad Request** - Invalid provider

```json
{
  "success": false,
  "message": "Unsupported payment provider: INVALID_PROVIDER"
}
```

**400 Bad Request** - Order not pending

```json
{
  "success": false,
  "message": "Cannot pay for order with status: PAID"
}
```

**403 Forbidden** - Order belongs to another user

```json
{
  "success": false,
  "message": "You can only pay for your own orders"
}
```

**404 Not Found** - Order not found

```json
{
  "success": false,
  "message": "Order not found"
}
```

**409 Conflict** - Payment already exists

```json
{
  "success": false,
  "message": "Payment already exists for this order"
}
```

---

### 2. Verify Payment

Verify payment status with the payment provider.

**Endpoint**: `GET /api/payments/verify/:transactionId`

**Access**: Private (Authenticated Users - Own Payments Only)

#### Path Parameters

- `transactionId`: Payment provider transaction ID

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Payment verified successfully",
  "data": {
    "id": "payment-uuid",
    "orderId": "order-uuid",
    "userId": "user-uuid",
    "provider": "STRIPE",
    "transactionId": "pi_1234567890",
    "status": "SUCCESS",
    "rawResponse": {
      "id": "pi_1234567890",
      "status": "succeeded",
      "amount": 9999
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Error Responses

**400 Bad Request** - Missing transaction ID

```json
{
  "success": false,
  "message": "Transaction ID is required"
}
```

**403 Forbidden** - Payment belongs to another user

```json
{
  "success": false,
  "message": "You can only verify your own payments"
}
```

**404 Not Found** - Payment not found

```json
{
  "success": false,
  "message": "Payment not found"
}
```

---

### 3. Get Payment by ID

Get detailed information about a specific payment.

**Endpoint**: `GET /api/payments/:id`

**Access**: Private (Authenticated Users - Own Payments Only)

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Payment retrieved successfully",
  "data": {
    "id": "payment-uuid",
    "orderId": "order-uuid",
    "userId": "user-uuid",
    "provider": "STRIPE",
    "transactionId": "pi_1234567890",
    "status": "SUCCESS",
    "rawResponse": {
      "id": "pi_1234567890",
      "status": "succeeded",
      "amount": 9999,
      "currency": "usd"
    },
    "order": {
      "id": "order-uuid",
      "totalAmount": 99.99,
      "status": "PAID"
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Error Responses

**403 Forbidden** - Payment belongs to another user

```json
{
  "success": false,
  "message": "You can only access your own payments"
}
```

**404 Not Found** - Payment not found

```json
{
  "success": false,
  "message": "Payment not found"
}
```

---

## Payment Providers

### Stripe

**Provider Code**: `STRIPE`

**Flow**:

1. Create Payment Intent
2. Return `clientSecret` to frontend
3. Frontend uses Stripe.js to complete payment
4. Webhook updates payment status

**Test Mode**: Uses `STRIPE_TEST_SECRET_KEY`
**Live Mode**: Uses `STRIPE_LIVE_SECRET_KEY`

### bKash

**Provider Code**: `BKASH`

**Flow**:

1. Create checkout payment
2. Return `paymentUrl` for user redirect
3. User completes payment on bKash
4. Webhook updates payment status

**Sandbox Mode**: Uses `BKASH_SANDBOX_*` credentials
**Live Mode**: Uses `BKASH_LIVE_*` credentials

---

## Payment Status

| Status    | Description                            |
| --------- | -------------------------------------- |
| `PENDING` | Payment initiated, awaiting completion |
| `SUCCESS` | Payment completed successfully         |
| `FAILED`  | Payment failed or was canceled         |

---

## Payment Flow

### Complete Payment Flow

```
1. CREATE ORDER
   └─ Status: PENDING
   └─ Stock: Validated (not reduced)

2. INITIATE PAYMENT
   └─ Payment Status: PENDING
   └─ Order Status: PENDING
   └─ Stock: Still not reduced

3. USER COMPLETES PAYMENT
   └─ Stripe: Frontend confirms with Stripe.js
   └─ bKash: User redirected to bKash payment page

4. WEBHOOK RECEIVED
   └─ Payment Status: SUCCESS
   └─ Order Status: PAID
   └─ Stock: Reduced atomically
```

### Webhook Processing

Both Stripe and bKash send webhooks to update payment status:

- **Stripe**: `POST /api/webhooks/stripe`
- **bKash**: `POST /api/webhooks/bkash`

Webhooks are processed automatically and update:

1. Payment status
2. Order status
3. Stock (on success)

---

## Examples

### Initiate Stripe Payment

```bash
curl -X POST http://localhost:3000/api/payments/initiate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "order-uuid",
    "provider": "STRIPE",
    "metadata": {
      "customerEmail": "customer@example.com"
    }
  }'
```

### Initiate bKash Payment

```bash
curl -X POST http://localhost:3000/api/payments/initiate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "order-uuid",
    "provider": "BKASH"
  }'
```

### Verify Payment

```bash
curl -X GET http://localhost:3000/api/payments/verify/pi_1234567890 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Payment Details

```bash
curl -X GET http://localhost:3000/api/payments/payment-uuid \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Frontend Integration

### Stripe Integration

```javascript
// 1. Initiate payment
const response = await fetch('/api/payments/initiate', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    orderId: 'order-uuid',
    provider: 'STRIPE'
  })
});

const { providerData } = await response.json();

// 2. Use Stripe.js to confirm payment
const stripe = Stripe('pk_test_...');
const { error } = await stripe.confirmCardPayment(providerData.clientSecret, {
  payment_method: {
    card: cardElement
  }
});

// 3. Payment status updated via webhook
```

### bKash Integration

```javascript
// 1. Initiate payment
const response = await fetch('/api/payments/initiate', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    orderId: 'order-uuid',
    provider: 'BKASH'
  })
});

const { providerData } = await response.json();

// 2. Redirect user to payment URL
window.location.href = providerData.paymentUrl;

// 3. User completes payment on bKash
// 4. bKash redirects to callback URL
// 5. Payment status updated via webhook
```

---

## Error Codes

| Status Code | Description                                  |
| ----------- | -------------------------------------------- |
| 200         | Success                                      |
| 400         | Bad Request (validation error)               |
| 401         | Unauthorized (missing/invalid token)         |
| 403         | Forbidden (accessing another user's payment) |
| 404         | Not Found                                    |
| 409         | Conflict (payment already exists)            |
| 500         | Internal Server Error                        |

---

## Security

1. **User Isolation**: Users can only access their own payments
2. **Order Validation**: Payments can only be created for user's own orders
3. **Status Validation**: Business rules prevent invalid status transitions
4. **Webhook Verification**: Stripe webhooks verify signatures
5. **Idempotent Processing**: Webhooks are processed idempotently

---

## Related Documentation

- [Orders API](./orders.md) - Create orders before payment
- [Payment Integrations](../PAYMENT_INTEGRATIONS.md) - Detailed integration guide
- [Webhooks](./webhooks.md) - Webhook handling documentation

---

## Testing

### Test Mode (Stripe)

Use Stripe test cards:

- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- 3D Secure: `4000 0025 0000 3155`

### Sandbox Mode (bKash)

Use bKash sandbox credentials provided by bKash.

---

## Configuration

Payment providers are configured via environment variables:

```env
# Stripe
STRIPE_MODE=test
STRIPE_TEST_SECRET_KEY=sk_test_...
STRIPE_TEST_WEBHOOK_SECRET=whsec_...

# bKash
BKASH_MODE=sandbox
BKASH_SANDBOX_APP_KEY=...
BKASH_SANDBOX_APP_SECRET=...
```

See [Payment Integrations](../PAYMENT_INTEGRATIONS.md) for complete configuration guide.



