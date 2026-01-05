# Products API Documentation

## Overview

The Products API provides endpoints for managing and viewing products. Public endpoints allow viewing active products, while admin endpoints provide full CRUD operations.

**Base URL**: `/api/products`

---

## Public Endpoints

### 1. List Active Products

Get a paginated list of active products.

**Endpoint**: `GET /api/products`

**Access**: Public

#### Query Parameters

| Parameter    | Type   | Default   | Description                         |
| ------------ | ------ | --------- | ----------------------------------- |
| `page`       | number | 1         | Page number                         |
| `limit`      | number | 10        | Items per page                      |
| `categoryId` | string | -         | Filter by category ID               |
| `minPrice`   | number | -         | Minimum price filter                |
| `maxPrice`   | number | -         | Maximum price filter                |
| `sortBy`     | string | createdAt | Sort field (name, price, createdAt) |
| `order`      | string | desc      | Sort order (asc, desc)              |

#### Response (200 OK)

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Product Name",
      "description": "Product description",
      "sku": "PROD-001",
      "price": 99.99,
      "stock": 100,
      "status": "ACTIVE",
      "categoryId": "category-uuid",
      "images": ["image1.jpg", "image2.jpg"],
      "isAvailable": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "pages": 5
  }
}
```

---

### 2. Get Product by ID

Get detailed information about a specific product.

**Endpoint**: `GET /api/products/:id`

**Access**: Public

#### Response (200 OK)

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Product Name",
    "description": "Product description",
    "sku": "PROD-001",
    "price": 99.99,
    "stock": 100,
    "status": "ACTIVE",
    "categoryId": "category-uuid",
    "category": {
      "id": "category-uuid",
      "name": "Category Name"
    },
    "images": ["image1.jpg"],
    "isAvailable": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Error Responses

**404 Not Found**

```json
{
  "success": false,
  "message": "Product not found"
}
```

---

### 3. Get Product by SKU

Get product information using SKU.

**Endpoint**: `GET /api/products/sku/:sku`

**Access**: Public

#### Response (200 OK)

Same structure as Get Product by ID.

---

### 4. Search Products

Search products by name or description.

**Endpoint**: `GET /api/products/search`

**Access**: Public

#### Query Parameters

| Parameter | Type   | Required | Description    |
| --------- | ------ | -------- | -------------- |
| `q`       | string | Yes      | Search query   |
| `page`    | number | No       | Page number    |
| `limit`   | number | No       | Items per page |

#### Response (200 OK)

Same structure as List Active Products.

---

## Admin Endpoints

All admin endpoints require:

- Authentication: `Authorization: Bearer <token>`
- Admin role: User must have `ADMIN` role

### 5. Create Product

Create a new product.

**Endpoint**: `POST /api/products`

**Access**: Admin

#### Request Body

```json
{
  "name": "Product Name",
  "description": "Product description",
  "sku": "PROD-001",
  "price": 99.99,
  "stock": 100,
  "categoryId": "category-uuid",
  "images": ["image1.jpg", "image2.jpg"]
}
```

#### Validation Rules

- `name`: Required, string, min 2 characters, max 200 characters
- `description`: Optional, string, max 1000 characters
- `sku`: Required, string, unique, alphanumeric with hyphens
- `price`: Required, number, min 0, max 999999.99
- `stock`: Required, integer, min 0
- `categoryId`: Optional, string, valid category UUID
- `images`: Optional, array of strings (URLs)

#### Response (201 Created)

```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "id": "uuid",
    "name": "Product Name",
    "sku": "PROD-001",
    "price": 99.99,
    "stock": 100,
    "status": "DRAFT",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 6. Update Product

Update an existing product.

**Endpoint**: `PUT /api/products/:id`

**Access**: Admin

#### Request Body

Same as Create Product (all fields optional).

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": {
    "id": "uuid",
    "name": "Updated Product Name",
    "sku": "PROD-001",
    "price": 129.99,
    "stock": 150,
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 7. Delete Product

Soft delete a product (sets status to INACTIVE).

**Endpoint**: `DELETE /api/products/:id`

**Access**: Admin

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

### 8. Get All Products (Admin)

Get all products including inactive ones.

**Endpoint**: `GET /api/products/admin/all`

**Access**: Admin

#### Query Parameters

Same as List Active Products, plus:

- `status`: Filter by status (ACTIVE, INACTIVE, DRAFT, DISCONTINUED)

#### Response (200 OK)

Same structure as List Active Products.

---

### 9. Get Low Stock Products

Get products with stock below threshold.

**Endpoint**: `GET /api/products/admin/low-stock`

**Access**: Admin

#### Query Parameters

| Parameter   | Type   | Default | Description     |
| ----------- | ------ | ------- | --------------- |
| `threshold` | number | 10      | Stock threshold |

#### Response (200 OK)

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Product Name",
      "sku": "PROD-001",
      "stock": 5,
      "status": "ACTIVE"
    }
  ]
}
```

---

### 10. Update Stock

Update product stock quantity.

**Endpoint**: `PATCH /api/products/:id/stock`

**Access**: Admin

#### Request Body

```json
{
  "stock": 150
}
```

#### Validation Rules

- `stock`: Required, integer, min 0

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Stock updated successfully",
  "data": {
    "id": "uuid",
    "stock": 150,
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 11. Activate Product

Activate a product (changes status from DRAFT to ACTIVE).

**Endpoint**: `PATCH /api/products/:id/activate`

**Access**: Admin

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Product activated successfully",
  "data": {
    "id": "uuid",
    "status": "ACTIVE",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Error Responses

**400 Bad Request** - Product has zero stock

```json
{
  "success": false,
  "message": "Cannot activate product with zero stock"
}
```

---

## Product Status

| Status         | Description                        |
| -------------- | ---------------------------------- |
| `DRAFT`        | Product created but not active     |
| `ACTIVE`       | Product is available for purchase  |
| `INACTIVE`     | Product is temporarily unavailable |
| `DISCONTINUED` | Product is permanently unavailable |

---

## Examples

### List Products

```bash
curl -X GET "http://localhost:3000/api/products?page=1&limit=10&categoryId=uuid"
```

### Create Product (Admin)

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Product",
    "sku": "PROD-002",
    "price": 99.99,
    "stock": 100,
    "categoryId": "category-uuid"
  }'
```

### Search Products

```bash
curl -X GET "http://localhost:3000/api/products/search?q=laptop&page=1&limit=10"
```

### Update Stock (Admin)

```bash
curl -X PATCH http://localhost:3000/api/products/uuid/stock \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "stock": 150
  }'
```

---

## Error Codes

| Status Code | Description                          |
| ----------- | ------------------------------------ |
| 200         | Success                              |
| 201         | Created                              |
| 400         | Bad Request (validation error)       |
| 401         | Unauthorized (missing/invalid token) |
| 403         | Forbidden (not admin)                |
| 404         | Not Found                            |
| 409         | Conflict (duplicate SKU)             |
| 500         | Internal Server Error                |

---

## Related Documentation

- [Orders API](./orders.md) - Create orders with products
- [Recommendations API](./recommendations.md) - Product recommendations
- [Authentication API](./authentication.md) - Admin authentication
