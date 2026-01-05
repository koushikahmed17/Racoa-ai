# Design Patterns Documentation

## Overview

This project implements several design patterns following Clean Architecture and SOLID principles. These patterns ensure maintainability, extensibility, and testability.

---

## Clean Architecture

### Layer Structure

```
┌─────────────────────────────────────┐
│     Presentation Layer              │
│  (Controllers, Routes, DTOs)       │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│     Business Logic Layer            │
│  (Services, Entities, Algorithms)  │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│     Data Access Layer               │
│  (Repositories, Prisma)             │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│     Database Layer                  │
│  (PostgreSQL)                      │
└─────────────────────────────────────┘
```

### Dependency Rule

**Dependencies point inward:**

- Controllers depend on Services
- Services depend on Repositories
- Repositories depend on Database
- **Never the reverse**

---

## SOLID Principles

### 1. Single Responsibility Principle (SRP)

Each class has one reason to change.

**Examples:**

- `OrderCalculator` - Only calculates order totals
- `StockReducer` - Only manages stock reduction
- `PaymentRepository` - Only handles payment data access
- `OrderService` - Only handles order business logic

### 2. Open/Closed Principle (OCP)

Open for extension, closed for modification.

**Examples:**

- **Payment Strategies**: New payment providers can be added without modifying existing code
- **Algorithms**: New calculation methods can be added without changing existing ones

### 3. Liskov Substitution Principle (LSP)

Subtypes must be substitutable for their base types.

**Examples:**

- `StripeStrategy` and `BkashStrategy` can be used interchangeably via `IPaymentStrategy`
- All payment strategies implement the same interface

### 4. Interface Segregation Principle (ISP)

Clients should not depend on interfaces they don't use.

**Examples:**

- `IPaymentStrategy` - Focused interface with only payment-related methods
- Separate interfaces for different concerns

### 5. Dependency Inversion Principle (DIP)

Depend on abstractions, not concretions.

**Examples:**

- Services depend on `IPaymentStrategy` interface, not concrete implementations
- Repositories abstract database access

---

## Design Patterns

### 1. Repository Pattern

**Purpose**: Abstract data access logic from business logic.

**Implementation:**

```javascript
// Repository Interface
class PaymentRepository {
  async createPayment(data, transaction) {}
  async findById(id, options, transaction) {}
  async findByTransactionId(transactionId) {}
}

// Usage in Service
class PaymentService {
  constructor() {
    this.paymentRepository = new PaymentRepository();
  }
}
```

**Benefits:**

- Easy to test (mock repositories)
- Database-agnostic business logic
- Centralized data access

**Files:**

- `src/repositories/PaymentRepository.js`
- `src/repositories/OrderRepository.js`
- `src/repositories/ProductRepository.js`

---

### 2. Strategy Pattern

**Purpose**: Define a family of algorithms, encapsulate each one, and make them interchangeable.

**Implementation:**

```javascript
// Strategy Interface
class IPaymentStrategy {
  async initiatePayment(order, metadata) {}
  async confirmPayment(data) {}
  async verifyPayment(transactionId) {}
}

// Concrete Strategies
class StripeStrategy extends IPaymentStrategy {}
class BkashStrategy extends IPaymentStrategy {}

// Context
class PaymentContext {
  constructor(strategy) {
    this.strategy = strategy;
  }

  async initiatePayment(order, metadata) {
    return await this.strategy.initiatePayment(order, metadata);
  }
}

// Factory
class PaymentFactory {
  static createStrategy(provider) {
    switch (provider) {
      case 'STRIPE':
        return new StripeStrategy();
      case 'BKASH':
        return new BkashStrategy();
    }
  }
}
```

**Benefits:**

- Easy to add new payment providers
- Core order logic doesn't change
- Each strategy is independently testable

**Files:**

- `src/services/payment/IPaymentStrategy.js`
- `src/services/payment/StripeStrategy.js`
- `src/services/payment/BkashStrategy.js`
- `src/services/payment/PaymentContext.js`
- `src/services/payment/PaymentFactory.js`

---

### 3. Factory Pattern

**Purpose**: Create objects without specifying the exact class.

**Implementation:**

```javascript
class PaymentFactory {
  static createStrategy(provider) {
    if (!this.isProviderSupported(provider)) {
      throw new Error(`Unsupported provider: ${provider}`);
    }

    switch (provider.toUpperCase()) {
      case 'STRIPE':
        return new StripeStrategy();
      case 'BKASH':
        return new BkashStrategy();
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  }

  static isProviderSupported(provider) {
    return ['STRIPE', 'BKASH'].includes(provider.toUpperCase());
  }
}
```

**Benefits:**

- Centralized object creation
- Easy to add new providers
- Type-safe provider validation

**Files:**

- `src/services/payment/PaymentFactory.js`

---

### 4. DTO Pattern (Data Transfer Object)

**Purpose**: Transfer data between layers without exposing domain models.

**Implementation:**

```javascript
class PaymentResponseDTO {
  constructor(payment) {
    this.id = payment.id;
    this.orderId = payment.orderId;
    this.provider = payment.provider;
    this.status = payment.status;
    // ... other fields
  }

  toObject() {
    return {
      id: this.id,
      orderId: this.orderId,
      provider: this.provider,
      status: this.status
    };
  }

  static fromEntity(payment) {
    return new PaymentResponseDTO(payment);
  }
}
```

**Benefits:**

- Control data exposure
- Version API responses
- Transform data format

**Files:**

- `src/dto/request/CreateOrderDTO.js`
- `src/dto/response/OrderResponseDTO.js`
- `src/dto/response/PaymentResponseDTO.js`

---

### 5. Service Layer Pattern

**Purpose**: Encapsulate business logic in a dedicated layer.

**Implementation:**

```javascript
class OrderService {
  constructor() {
    this.orderRepository = new OrderRepository();
    this.productRepository = new ProductRepository();
  }

  async createOrder(userId, items) {
    // Business logic here
    // 1. Validate products
    // 2. Calculate totals
    // 3. Create order
    // 4. Create order items
  }
}
```

**Benefits:**

- Centralized business logic
- Reusable across controllers
- Easy to test

**Files:**

- `src/services/orderService.js`
- `src/services/paymentService.js`
- `src/services/productService.js`

---

### 6. Entity Pattern

**Purpose**: Encapsulate domain logic in domain objects.

**Implementation:**

```javascript
class Order {
  constructor(data) {
    this.id = data.id;
    this.userId = data.userId;
    this.totalAmount = data.totalAmount;
    this.status = data.status;
    this.items = data.orderItems?.map((item) => new OrderItem(item)) || [];
  }

  calculateTotal() {
    return this.items.reduce((sum, item) => sum + item.getSubtotal(), 0);
  }

  canBeCanceled() {
    return this.status === 'PENDING';
  }
}
```

**Benefits:**

- Business logic in domain objects
- Rich domain model
- Self-contained validation

**Files:**

- `src/core/entities/Order.js`
- `src/core/entities/OrderItem.js`
- `src/core/entities/Payment.js`
- `src/core/entities/Product.js`
- `src/core/entities/User.js`

---

### 7. Singleton Pattern

**Purpose**: Ensure only one instance of a class exists.

**Implementation:**

```javascript
class CacheService {
  constructor() {
    if (CacheService.instance) {
      return CacheService.instance;
    }

    this.redis = null;
    CacheService.instance = this;
  }

  async connect() {
    if (!this.redis) {
      this.redis = createRedisConnection();
    }
    return this.redis;
  }
}
```

**Benefits:**

- Single connection instance
- Resource efficiency
- Global access point

**Files:**

- `src/services/cache/CacheService.js`

---

### 8. Template Method Pattern

**Purpose**: Define the skeleton of an algorithm in a base class.

**Implementation:**

```javascript
class IPaymentStrategy {
  async initiatePayment(order, metadata) {
    // Template method
    this.validateOrder(order);
    const result = await this.createPaymentIntent(order, metadata);
    this.logPaymentInitiation(result);
    return result;
  }

  // Abstract methods (implemented by subclasses)
  async createPaymentIntent(order, metadata) {
    throw new Error('Must be implemented by subclass');
  }
}
```

**Benefits:**

- Code reuse
- Consistent structure
- Flexible implementation

**Files:**

- `src/services/payment/IPaymentStrategy.js`

---

## Algorithm Patterns

### 1. Deterministic Algorithms

**Purpose**: Pure functions that always produce the same output for the same input.

**Implementation:**

```javascript
// OrderCalculator.js
function calculateSubtotal(price, quantity) {
  if (price < 0 || quantity <= 0) {
    throw new Error('Invalid input');
  }
  return Math.round(price * quantity * 100) / 100;
}

function calculateTotal(items) {
  return items.reduce((sum, item) => {
    return sum + calculateSubtotal(item.price, item.quantity);
  }, 0);
}
```

**Benefits:**

- Predictable results
- Easy to test
- No side effects

**Files:**

- `src/algorithms/calculation/OrderCalculator.js`
- `src/algorithms/stockManagement/StockReducer.js`

---

### 2. DFS (Depth-First Search)

**Purpose**: Traverse hierarchical category tree.

**Implementation:**

```javascript
class CategoryTreeTraversal {
  static getAllDescendantIds(startNode, includeSelf = true) {
    const categoryIds = [];

    if (includeSelf) {
      categoryIds.push(startNode.id);
    }

    this._dfsTraversal(startNode, categoryIds);
    return categoryIds;
  }

  static _dfsTraversal(node, result) {
    for (const child of node.getChildren()) {
      result.push(child.id);
      this._dfsTraversal(child, result);
    }
  }
}
```

**Benefits:**

- Efficient tree traversal
- Finds all descendants
- Used for product recommendations

**Files:**

- `src/algorithms/dfs/CategoryTreeTraversal.js`
- `src/algorithms/dfs/TreeNode.js`

---

## Middleware Patterns

### 1. Chain of Responsibility

**Purpose**: Pass requests through a chain of handlers.

**Implementation:**

```javascript
// Express middleware chain
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('combined'));
app.use('/api', routes);
app.use(errorHandler);
```

**Benefits:**

- Modular request processing
- Easy to add/remove handlers
- Separation of concerns

---

### 2. Decorator Pattern

**Purpose**: Add behavior to objects dynamically.

**Implementation:**

```javascript
// asyncHandler decorator
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Usage
const getOrder = asyncHandler(async (req, res) => {
  // Async code
});
```

**Benefits:**

- Add error handling to async functions
- Reusable wrapper
- Clean code

**Files:**

- `src/middleware/asyncHandler.js`

---

## Caching Patterns

### 1. Cache-Aside Pattern

**Purpose**: Application manages cache directly.

**Implementation:**

```javascript
async getCategoryTree() {
  // Check cache first
  const cached = await this.cacheService.get('category:tree');
  if (cached) {
    return cached;
  }

  // If not in cache, fetch from database
  const tree = await this.categoryRepository.findAll();

  // Store in cache
  await this.cacheService.set('category:tree', tree, 3600);

  return tree;
}
```

**Benefits:**

- Application controls cache
- Graceful degradation
- Flexible invalidation

**Files:**

- `src/services/recommendation/CategoryCacheService.js`

---

## Best Practices

1. **Dependency Injection**: Pass dependencies through constructors
2. **Interface Segregation**: Keep interfaces focused
3. **Single Responsibility**: One class, one purpose
4. **Open/Closed**: Extend, don't modify
5. **Testability**: All patterns support unit testing

---

## Related Documentation

- [Database Schema](./database-schema.md)
- [Algorithms](./algorithms.md)
- [API Documentation](../api/)
