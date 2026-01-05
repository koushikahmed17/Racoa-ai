# Authentication API Documentation

## Overview

The Authentication API provides endpoints for user registration and login. All authentication endpoints are public and use JWT tokens for session management.

**Base URL**: `/api/auth`

---

## Endpoints

### 1. Register User

Register a new user account.

**Endpoint**: `POST /api/auth/register`

**Access**: Public

**Rate Limit**: 5 requests per 15 minutes

#### Request Body

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Validation Rules

- `name`: Required, string, min 2 characters, max 100 characters
- `email`: Required, valid email format, unique
- `password`: Required, string, min 6 characters

#### Response (201 Created)

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Error Responses

**400 Bad Request** - Validation error

```json
{
  "success": false,
  "message": "Validation error",
  "errors": ["Email is required", "Password must be at least 6 characters"]
}
```

**400 Bad Request** - Duplicate email

```json
{
  "success": false,
  "message": "Email already exists"
}
```

**429 Too Many Requests** - Rate limit exceeded

```json
{
  "success": false,
  "message": "Too many requests, please try again later"
}
```

---

### 2. Login User

Authenticate user and receive JWT token.

**Endpoint**: `POST /api/auth/login`

**Access**: Public

**Rate Limit**: 5 requests per 15 minutes

#### Request Body

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Validation Rules

- `email`: Required, valid email format
- `password`: Required, string

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Error Responses

**400 Bad Request** - Validation error

```json
{
  "success": false,
  "message": "Validation error",
  "errors": ["Email is required"]
}
```

**401 Unauthorized** - Invalid credentials

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**429 Too Many Requests** - Rate limit exceeded

```json
{
  "success": false,
  "message": "Too many requests, please try again later"
}
```

---

## Authentication Flow

### 1. Register or Login

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 2. Use Token in Requests

Save the token from the response and include it in subsequent requests:

```bash
curl -X GET http://localhost:3000/api/users/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## JWT Token Details

### Token Structure

- **Algorithm**: HS256
- **Expiration**: 7 days (configurable via `JWT_EXPIRES_IN`)
- **Payload**: Contains user `id` and `role`

### Token Usage

Include the token in the `Authorization` header:

```
Authorization: Bearer <your-jwt-token>
```

### Token Expiration

When a token expires, you'll receive a `401 Unauthorized` response. The user must login again to get a new token.

---

## Security Features

1. **Password Hashing**: All passwords are hashed using bcrypt before storage
2. **Rate Limiting**: Authentication endpoints are rate-limited to prevent brute force attacks
3. **JWT Tokens**: Secure, stateless authentication
4. **Input Validation**: All inputs are validated using Joi schemas
5. **SQL Injection Protection**: Prisma ORM prevents SQL injection

---

## User Roles

### USER

- Default role for registered users
- Can access their own resources
- Can create orders and payments

### ADMIN

- Elevated privileges
- Can manage products
- Can view all orders and payments
- Can manage cache

---

## Error Codes

| Status Code | Description                        |
| ----------- | ---------------------------------- |
| 200         | Success                            |
| 201         | Created                            |
| 400         | Bad Request (validation error)     |
| 401         | Unauthorized (invalid credentials) |
| 429         | Too Many Requests (rate limit)     |
| 500         | Internal Server Error              |

---

## Examples

### JavaScript (Fetch)

```javascript
// Register
const register = async () => {
  const response = await fetch('http://localhost:3000/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123'
    })
  });

  const data = await response.json();
  localStorage.setItem('token', data.data.token);
};

// Login
const login = async () => {
  const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: 'john@example.com',
      password: 'password123'
    })
  });

  const data = await response.json();
  localStorage.setItem('token', data.data.token);
};
```

### cURL

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

---

## Testing

Use the provided test accounts (if seeded):

**Admin Account:**

- Email: `admin@raco.ai`
- Password: `admin123`

**User Account:**

- Email: `user@raco.ai`
- Password: `user123`

---

## Related Documentation

- [User API](./users.md) - User profile management
- [Orders API](./orders.md) - Order management
- [Payments API](./payments.md) - Payment processing



## Overview

The Authentication API provides endpoints for user registration and login. All authentication endpoints are public and use JWT tokens for session management.

**Base URL**: `/api/auth`

---

## Endpoints

### 1. Register User

Register a new user account.

**Endpoint**: `POST /api/auth/register`

**Access**: Public

**Rate Limit**: 5 requests per 15 minutes

#### Request Body

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Validation Rules

- `name`: Required, string, min 2 characters, max 100 characters
- `email`: Required, valid email format, unique
- `password`: Required, string, min 6 characters

#### Response (201 Created)

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Error Responses

**400 Bad Request** - Validation error

```json
{
  "success": false,
  "message": "Validation error",
  "errors": ["Email is required", "Password must be at least 6 characters"]
}
```

**400 Bad Request** - Duplicate email

```json
{
  "success": false,
  "message": "Email already exists"
}
```

**429 Too Many Requests** - Rate limit exceeded

```json
{
  "success": false,
  "message": "Too many requests, please try again later"
}
```

---

### 2. Login User

Authenticate user and receive JWT token.

**Endpoint**: `POST /api/auth/login`

**Access**: Public

**Rate Limit**: 5 requests per 15 minutes

#### Request Body

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Validation Rules

- `email`: Required, valid email format
- `password`: Required, string

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Error Responses

**400 Bad Request** - Validation error

```json
{
  "success": false,
  "message": "Validation error",
  "errors": ["Email is required"]
}
```

**401 Unauthorized** - Invalid credentials

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**429 Too Many Requests** - Rate limit exceeded

```json
{
  "success": false,
  "message": "Too many requests, please try again later"
}
```

---

## Authentication Flow

### 1. Register or Login

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 2. Use Token in Requests

Save the token from the response and include it in subsequent requests:

```bash
curl -X GET http://localhost:3000/api/users/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## JWT Token Details

### Token Structure

- **Algorithm**: HS256
- **Expiration**: 7 days (configurable via `JWT_EXPIRES_IN`)
- **Payload**: Contains user `id` and `role`

### Token Usage

Include the token in the `Authorization` header:

```
Authorization: Bearer <your-jwt-token>
```

### Token Expiration

When a token expires, you'll receive a `401 Unauthorized` response. The user must login again to get a new token.

---

## Security Features

1. **Password Hashing**: All passwords are hashed using bcrypt before storage
2. **Rate Limiting**: Authentication endpoints are rate-limited to prevent brute force attacks
3. **JWT Tokens**: Secure, stateless authentication
4. **Input Validation**: All inputs are validated using Joi schemas
5. **SQL Injection Protection**: Prisma ORM prevents SQL injection

---

## User Roles

### USER

- Default role for registered users
- Can access their own resources
- Can create orders and payments

### ADMIN

- Elevated privileges
- Can manage products
- Can view all orders and payments
- Can manage cache

---

## Error Codes

| Status Code | Description                        |
| ----------- | ---------------------------------- |
| 200         | Success                            |
| 201         | Created                            |
| 400         | Bad Request (validation error)     |
| 401         | Unauthorized (invalid credentials) |
| 429         | Too Many Requests (rate limit)     |
| 500         | Internal Server Error              |

---

## Examples

### JavaScript (Fetch)

```javascript
// Register
const register = async () => {
  const response = await fetch('http://localhost:3000/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123'
    })
  });

  const data = await response.json();
  localStorage.setItem('token', data.data.token);
};

// Login
const login = async () => {
  const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: 'john@example.com',
      password: 'password123'
    })
  });

  const data = await response.json();
  localStorage.setItem('token', data.data.token);
};
```

### cURL

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

---

## Testing

Use the provided test accounts (if seeded):

**Admin Account:**

- Email: `admin@raco.ai`
- Password: `admin123`

**User Account:**

- Email: `user@raco.ai`
- Password: `user123`

---

## Related Documentation

- [User API](./users.md) - User profile management
- [Orders API](./orders.md) - Order management
- [Payments API](./payments.md) - Payment processing



