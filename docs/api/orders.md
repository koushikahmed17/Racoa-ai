# Orders API Documentation

## Overview

The Orders API provides endpoints for creating and managing orders. All endpoints require authentication and users can only access their own orders.

**Base URL**: `/api/orders`

**Authentication**: Required (Bearer Token)

---

## Endpoints

### 1. Create Order

Create a new order with multiple products.

**Endpoint**: `POST /api/orders`

**Access**: Private (Authenticated Users)

#### Request Body

```json
{
  "items": [
    {
      "productId": "product-uuid-1",
      "quantity": 2
    },
    {
      "productId": "product-uuid-2",
      "quantity": 1
    }
  ]
}
```

#### Validation Rules

- `items`: Required, array, min 1 item
- `items[].productId`: Required, string, valid product UUID
- `items[].quantity`: Required, integer, min 1

#### Business Rules

1. Products must be active and in stock
2. Stock availability is validated before order creation
3. Prices are snapshotted at order time
4. Order status is set to `PENDING`
5. Stock is NOT reduced until payment is successful

#### Response (201 Created)

```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "id": "order-uuid",
    "userId": "user-uuid",
    "totalAmount": 299.98,
    "status": "PENDING",
    "items": [
      {
        "id": "item-uuid-1",
        "productId": "product-uuid-1",
        "quantity": 2,
        "price": 99.99,
        "subtotal": 199.98,
        "product": {
          "id": "product-uuid-1",
          "name": "Product Name",
          "sku": "PROD-001"
        }
      },
      {
        "id": "item-uuid-2",
        "productId": "product-uuid-2",
        "quantity": 1,
        "price": 100.0,
        "subtotal": 100.0
      }
    ],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Error Responses

**400 Bad Request** - Validation error

```json
{
  "success": false,
  "message": "Validation error",
  "errors": ["Items array cannot be empty"]
}
```

**400 Bad Request** - Insufficient stock

```json
{
  "success": false,
  "message": "Insufficient stock for product: Product Name"
}
```

**400 Bad Request** - Product not available

```json
{
  "success": false,
  "message": "Product is not available: Product Name"
}
```

**404 Not Found** - Product not found

```json
{
  "success": false,
  "message": "Product not found"
}
```

---

### 2. Get My Orders

Get a paginated list of the current user's orders.

**Endpoint**: `GET /api/orders`

**Access**: Private (Authenticated Users)

#### Query Parameters

| Parameter | Type   | Default | Description                                |
| --------- | ------ | ------- | ------------------------------------------ |
| `page`    | number | 1       | Page number                                |
| `limit`   | number | 10      | Items per page                             |
| `status`  | string | -       | Filter by status (PENDING, PAID, CANCELED) |

#### Response (200 OK)

```json
{
  "success": true,
  "data": [
    {
      "id": "order-uuid",
      "userId": "user-uuid",
      "totalAmount": 299.98,
      "status": "PENDING",
      "items": [
        {
          "id": "item-uuid",
          "productId": "product-uuid",
          "quantity": 2,
          "price": 99.99,
          "subtotal": 199.98
        }
      ],
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "pages": 1
  }
}
```

---

### 3. Get Order by ID

Get detailed information about a specific order.

**Endpoint**: `GET /api/orders/:id`

**Access**: Private (Authenticated Users - Own Orders Only)

#### Response (200 OK)

```json
{
  "success": true,
  "data": {
    "id": "order-uuid",
    "userId": "user-uuid",
    "totalAmount": 299.98,
    "status": "PENDING",
    "items": [
      {
        "id": "item-uuid",
        "orderId": "order-uuid",
        "productId": "product-uuid",
        "quantity": 2,
        "price": 99.99,
        "subtotal": 199.98,
        "product": {
          "id": "product-uuid",
          "name": "Product Name",
          "sku": "PROD-001",
          "images": ["image1.jpg"]
        }
      }
    ],
    "payment": null,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Error Responses

**403 Forbidden** - Order belongs to another user

```json
{
  "success": false,
  "message": "You can only access your own orders"
}
```

**404 Not Found** - Order not found

```json
{
  "success": false,
  "message": "Order not found"
}
```

---

### 4. Cancel Order

Cancel a pending order.

**Endpoint**: `PATCH /api/orders/:id/cancel`

**Access**: Private (Authenticated Users - Own Orders Only)

#### Business Rules

1. Only `PENDING` orders can be canceled
2. `PAID` orders cannot be canceled
3. Order status changes to `CANCELED`

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Order canceled successfully",
  "data": {
    "id": "order-uuid",
    "status": "CANCELED",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Error Responses

**400 Bad Request** - Cannot cancel paid order

```json
{
  "success": false,
  "message": "Cannot cancel order with status: PAID"
}
```

**403 Forbidden** - Order belongs to another user

```json
{
  "success": false,
  "message": "You can only cancel your own orders"
}
```

**404 Not Found** - Order not found

```json
{
  "success": false,
  "message": "Order not found"
}
```

---

## Order Status

| Status     | Description                         |
| ---------- | ----------------------------------- |
| `PENDING`  | Order created, awaiting payment     |
| `PAID`     | Payment successful, order confirmed |
| `CANCELED` | Order canceled by user              |

---

## Order Calculation

### Subtotal Calculation

```
subtotal = price × quantity
```

### Total Calculation

```
total = sum of all item subtotals
```

### Example

```
Item 1: price = 99.99, quantity = 2
  → subtotal = 99.99 × 2 = 199.98

Item 2: price = 100.00, quantity = 1
  → subtotal = 100.00 × 1 = 100.00

Total = 199.98 + 100.00 = 299.98
```

---

## Stock Management

### Important Notes

1. **Stock is NOT reduced on order creation**
2. **Stock is reduced ONLY after successful payment**
3. Stock validation occurs:
   - During order creation (availability check)
   - During payment processing (actual reduction)

### Stock Reduction Flow

```
1. User creates order → Stock validated (not reduced)
2. User initiates payment → Stock still not reduced
3. Payment succeeds → Stock reduced atomically
4. Order status → PENDING → PAID
```

---

## Examples

### Create Order

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "productId": "product-uuid-1",
        "quantity": 2
      },
      {
        "productId": "product-uuid-2",
        "quantity": 1
      }
    ]
  }'
```

### Get My Orders

```bash
curl -X GET "http://localhost:3000/api/orders?page=1&limit=10&status=PENDING" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Order Details

```bash
curl -X GET http://localhost:3000/api/orders/order-uuid \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Cancel Order

```bash
curl -X PATCH http://localhost:3000/api/orders/order-uuid/cancel \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Error Codes

| Status Code | Description                                      |
| ----------- | ------------------------------------------------ |
| 200         | Success                                          |
| 201         | Created                                          |
| 400         | Bad Request (validation/business rule violation) |
| 401         | Unauthorized (missing/invalid token)             |
| 403         | Forbidden (accessing another user's order)       |
| 404         | Not Found                                        |
| 500         | Internal Server Error                            |

---

## Related Documentation

- [Payments API](./payments.md) - Process payments for orders
- [Products API](./products.md) - View available products
- [Authentication API](./authentication.md) - Get authentication token

---

## Order Lifecycle

```
1. CREATE ORDER
   └─ Status: PENDING
   └─ Stock: Validated (not reduced)

2. INITIATE PAYMENT
   └─ Status: PENDING
   └─ Stock: Still not reduced

3. PAYMENT SUCCESS
   └─ Status: PAID
   └─ Stock: Reduced atomically

4. CANCEL ORDER (if PENDING)
   └─ Status: CANCELED
   └─ Stock: Not reduced (was never reduced)
```

---

## Security

1. **User Isolation**: Users can only access their own orders
2. **Price Snapshot**: Prices are captured at order time, preventing price manipulation
3. **Stock Validation**: Stock is validated before order creation
4. **Atomic Operations**: Order creation and payment processing use database transactions
5. **Status Validation**: Business rules prevent invalid status transitions



## Overview

The Orders API provides endpoints for creating and managing orders. All endpoints require authentication and users can only access their own orders.

**Base URL**: `/api/orders`

**Authentication**: Required (Bearer Token)

---

## Endpoints

### 1. Create Order

Create a new order with multiple products.

**Endpoint**: `POST /api/orders`

**Access**: Private (Authenticated Users)

#### Request Body

```json
{
  "items": [
    {
      "productId": "product-uuid-1",
      "quantity": 2
    },
    {
      "productId": "product-uuid-2",
      "quantity": 1
    }
  ]
}
```

#### Validation Rules

- `items`: Required, array, min 1 item
- `items[].productId`: Required, string, valid product UUID
- `items[].quantity`: Required, integer, min 1

#### Business Rules

1. Products must be active and in stock
2. Stock availability is validated before order creation
3. Prices are snapshotted at order time
4. Order status is set to `PENDING`
5. Stock is NOT reduced until payment is successful

#### Response (201 Created)

```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "id": "order-uuid",
    "userId": "user-uuid",
    "totalAmount": 299.98,
    "status": "PENDING",
    "items": [
      {
        "id": "item-uuid-1",
        "productId": "product-uuid-1",
        "quantity": 2,
        "price": 99.99,
        "subtotal": 199.98,
        "product": {
          "id": "product-uuid-1",
          "name": "Product Name",
          "sku": "PROD-001"
        }
      },
      {
        "id": "item-uuid-2",
        "productId": "product-uuid-2",
        "quantity": 1,
        "price": 100.0,
        "subtotal": 100.0
      }
    ],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Error Responses

**400 Bad Request** - Validation error

```json
{
  "success": false,
  "message": "Validation error",
  "errors": ["Items array cannot be empty"]
}
```

**400 Bad Request** - Insufficient stock

```json
{
  "success": false,
  "message": "Insufficient stock for product: Product Name"
}
```

**400 Bad Request** - Product not available

```json
{
  "success": false,
  "message": "Product is not available: Product Name"
}
```

**404 Not Found** - Product not found

```json
{
  "success": false,
  "message": "Product not found"
}
```

---

### 2. Get My Orders

Get a paginated list of the current user's orders.

**Endpoint**: `GET /api/orders`

**Access**: Private (Authenticated Users)

#### Query Parameters

| Parameter | Type   | Default | Description                                |
| --------- | ------ | ------- | ------------------------------------------ |
| `page`    | number | 1       | Page number                                |
| `limit`   | number | 10      | Items per page                             |
| `status`  | string | -       | Filter by status (PENDING, PAID, CANCELED) |

#### Response (200 OK)

```json
{
  "success": true,
  "data": [
    {
      "id": "order-uuid",
      "userId": "user-uuid",
      "totalAmount": 299.98,
      "status": "PENDING",
      "items": [
        {
          "id": "item-uuid",
          "productId": "product-uuid",
          "quantity": 2,
          "price": 99.99,
          "subtotal": 199.98
        }
      ],
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "pages": 1
  }
}
```

---

### 3. Get Order by ID

Get detailed information about a specific order.

**Endpoint**: `GET /api/orders/:id`

**Access**: Private (Authenticated Users - Own Orders Only)

#### Response (200 OK)

```json
{
  "success": true,
  "data": {
    "id": "order-uuid",
    "userId": "user-uuid",
    "totalAmount": 299.98,
    "status": "PENDING",
    "items": [
      {
        "id": "item-uuid",
        "orderId": "order-uuid",
        "productId": "product-uuid",
        "quantity": 2,
        "price": 99.99,
        "subtotal": 199.98,
        "product": {
          "id": "product-uuid",
          "name": "Product Name",
          "sku": "PROD-001",
          "images": ["image1.jpg"]
        }
      }
    ],
    "payment": null,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Error Responses

**403 Forbidden** - Order belongs to another user

```json
{
  "success": false,
  "message": "You can only access your own orders"
}
```

**404 Not Found** - Order not found

```json
{
  "success": false,
  "message": "Order not found"
}
```

---

### 4. Cancel Order

Cancel a pending order.

**Endpoint**: `PATCH /api/orders/:id/cancel`

**Access**: Private (Authenticated Users - Own Orders Only)

#### Business Rules

1. Only `PENDING` orders can be canceled
2. `PAID` orders cannot be canceled
3. Order status changes to `CANCELED`

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Order canceled successfully",
  "data": {
    "id": "order-uuid",
    "status": "CANCELED",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Error Responses

**400 Bad Request** - Cannot cancel paid order

```json
{
  "success": false,
  "message": "Cannot cancel order with status: PAID"
}
```

**403 Forbidden** - Order belongs to another user

```json
{
  "success": false,
  "message": "You can only cancel your own orders"
}
```

**404 Not Found** - Order not found

```json
{
  "success": false,
  "message": "Order not found"
}
```

---

## Order Status

| Status     | Description                         |
| ---------- | ----------------------------------- |
| `PENDING`  | Order created, awaiting payment     |
| `PAID`     | Payment successful, order confirmed |
| `CANCELED` | Order canceled by user              |

---

## Order Calculation

### Subtotal Calculation

```
subtotal = price × quantity
```

### Total Calculation

```
total = sum of all item subtotals
```

### Example

```
Item 1: price = 99.99, quantity = 2
  → subtotal = 99.99 × 2 = 199.98

Item 2: price = 100.00, quantity = 1
  → subtotal = 100.00 × 1 = 100.00

Total = 199.98 + 100.00 = 299.98
```

---

## Stock Management

### Important Notes

1. **Stock is NOT reduced on order creation**
2. **Stock is reduced ONLY after successful payment**
3. Stock validation occurs:
   - During order creation (availability check)
   - During payment processing (actual reduction)

### Stock Reduction Flow

```
1. User creates order → Stock validated (not reduced)
2. User initiates payment → Stock still not reduced
3. Payment succeeds → Stock reduced atomically
4. Order status → PENDING → PAID
```

---

## Examples

### Create Order

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "productId": "product-uuid-1",
        "quantity": 2
      },
      {
        "productId": "product-uuid-2",
        "quantity": 1
      }
    ]
  }'
```

### Get My Orders

```bash
curl -X GET "http://localhost:3000/api/orders?page=1&limit=10&status=PENDING" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Order Details

```bash
curl -X GET http://localhost:3000/api/orders/order-uuid \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Cancel Order

```bash
curl -X PATCH http://localhost:3000/api/orders/order-uuid/cancel \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Error Codes

| Status Code | Description                                      |
| ----------- | ------------------------------------------------ |
| 200         | Success                                          |
| 201         | Created                                          |
| 400         | Bad Request (validation/business rule violation) |
| 401         | Unauthorized (missing/invalid token)             |
| 403         | Forbidden (accessing another user's order)       |
| 404         | Not Found                                        |
| 500         | Internal Server Error                            |

---

## Related Documentation

- [Payments API](./payments.md) - Process payments for orders
- [Products API](./products.md) - View available products
- [Authentication API](./authentication.md) - Get authentication token

---

## Order Lifecycle

```
1. CREATE ORDER
   └─ Status: PENDING
   └─ Stock: Validated (not reduced)

2. INITIATE PAYMENT
   └─ Status: PENDING
   └─ Stock: Still not reduced

3. PAYMENT SUCCESS
   └─ Status: PAID
   └─ Stock: Reduced atomically

4. CANCEL ORDER (if PENDING)
   └─ Status: CANCELED
   └─ Stock: Not reduced (was never reduced)
```

---

## Security

1. **User Isolation**: Users can only access their own orders
2. **Price Snapshot**: Prices are captured at order time, preventing price manipulation
3. **Stock Validation**: Stock is validated before order creation
4. **Atomic Operations**: Order creation and payment processing use database transactions
5. **Status Validation**: Business rules prevent invalid status transitions



