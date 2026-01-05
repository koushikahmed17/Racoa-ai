# Database Schema Documentation

## Overview

The database schema is defined using Prisma ORM and uses PostgreSQL as the database engine. The schema follows relational database best practices with proper indexing, foreign keys, and cascading deletes.

---

## Models

### User

User accounts for authentication and authorization.

```prisma
model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  password  String
  role      UserRole @default(USER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  orders   Order[]
  payments Payment[]

  @@map("users")
}
```

**Fields:**

- `id`: UUID primary key
- `name`: User's full name
- `email`: Unique email address (indexed)
- `password`: Hashed password (bcrypt)
- `role`: User role (USER, ADMIN)
- `createdAt`: Account creation timestamp
- `updatedAt`: Last update timestamp

**Relations:**

- One-to-many with `Order`
- One-to-many with `Payment`

---

### Product

Product catalog with stock management.

```prisma
model Product {
  id          String        @id @default(uuid())
  name        String
  description String?
  sku         String        @unique
  price       Decimal       @db.Decimal(10, 2)
  stock       Int           @default(0)
  status      ProductStatus @default(DRAFT)
  categoryId  String?
  images      String[]
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  category   Category?   @relation(fields: [categoryId], references: [id], onDelete: SetNull)
  orderItems OrderItem[]

  @@map("products")
}
```

**Fields:**

- `id`: UUID primary key
- `name`: Product name
- `description`: Optional product description
- `sku`: Unique SKU (indexed)
- `price`: Product price (Decimal 10,2)
- `stock`: Available stock quantity
- `status`: Product status (ACTIVE, INACTIVE, OUT_OF_STOCK, DISCONTINUED, DRAFT)
- `categoryId`: Optional category reference
- `images`: Array of image URLs
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

**Relations:**

- Many-to-one with `Category` (optional)
- One-to-many with `OrderItem`

**Indexes:**

- `sku` (unique)

---

### Category

Hierarchical category structure for product organization.

```prisma
model Category {
  id          String   @id @default(uuid())
  name        String
  slug        String   @unique
  description String?
  parentId    String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  parent   Category?  @relation("CategoryTree", fields: [parentId], references: [id], onDelete: SetNull)
  children Category[] @relation("CategoryTree")
  products Product[]

  @@map("categories")
}
```

**Fields:**

- `id`: UUID primary key
- `name`: Category name
- `slug`: Unique URL-friendly identifier (indexed)
- `description`: Optional category description
- `parentId`: Optional parent category reference (self-referential)
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

**Relations:**

- Self-referential (parent-child relationship)
- One-to-many with `Product`

**Indexes:**

- `slug` (unique)

**Tree Structure:**

- Supports hierarchical categories
- Used for DFS-based product recommendations

---

### Order

Customer orders with status tracking.

```prisma
model Order {
  id          String      @id @default(uuid())
  userId      String
  totalAmount Decimal     @db.Decimal(10, 2)
  status      OrderStatus @default(PENDING)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  user       User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  orderItems OrderItem[]
  payment    Payment?

  @@map("orders")
}
```

**Fields:**

- `id`: UUID primary key
- `userId`: Foreign key to User
- `totalAmount`: Total order amount (Decimal 10,2)
- `status`: Order status (PENDING, PAID, CANCELED)
- `createdAt`: Order creation timestamp
- `updatedAt`: Last update timestamp

**Relations:**

- Many-to-one with `User` (cascade delete)
- One-to-many with `OrderItem`
- One-to-one with `Payment`

**Indexes:**

- `userId` (for user order queries)

---

### OrderItem

Individual items within an order.

```prisma
model OrderItem {
  id        String   @id @default(uuid())
  orderId   String
  productId String
  quantity  Int
  price     Decimal  @db.Decimal(10, 2)
  subtotal  Decimal  @db.Decimal(10, 2)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  order   Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id])

  @@map("order_items")
}
```

**Fields:**

- `id`: UUID primary key
- `orderId`: Foreign key to Order
- `productId`: Foreign key to Product
- `quantity`: Item quantity
- `price`: Snapshot price at order time (Decimal 10,2)
- `subtotal`: Calculated subtotal (price × quantity)
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

**Relations:**

- Many-to-one with `Order` (cascade delete)
- Many-to-one with `Product`

**Indexes:**

- `orderId` (for order item queries)
- `productId` (for product order history)

**Important:**

- Price is snapshotted at order time
- Prevents price manipulation

---

### Payment

Payment transactions linked to orders.

```prisma
model Payment {
  id            String          @id @default(uuid())
  orderId       String          @unique
  userId        String
  provider      PaymentProvider
  transactionId String?         @unique
  status        PaymentStatus   @default(PENDING)
  rawResponse   Json?
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt

  order Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
  user  User  @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("payments")
}
```

**Fields:**

- `id`: UUID primary key
- `orderId`: Foreign key to Order (unique, one payment per order)
- `userId`: Foreign key to User
- `provider`: Payment provider (STRIPE, BKASH, CASH_ON_DELIVERY)
- `transactionId`: Provider transaction ID (unique, indexed)
- `status`: Payment status (PENDING, SUCCESS, FAILED)
- `rawResponse`: JSON storage for provider responses
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

**Relations:**

- One-to-one with `Order` (cascade delete)
- Many-to-one with `User` (cascade delete)

**Indexes:**

- `orderId` (unique)
- `transactionId` (unique, for webhook lookups)

---

## Enums

### UserRole

```prisma
enum UserRole {
  USER
  ADMIN
}
```

### OrderStatus

```prisma
enum OrderStatus {
  PENDING
  PAID
  CANCELED
}
```

### PaymentStatus

```prisma
enum PaymentStatus {
  PENDING
  SUCCESS
  FAILED
}
```

### PaymentProvider

```prisma
enum PaymentProvider {
  STRIPE
  BKASH
  CASH_ON_DELIVERY
}
```

### ProductStatus

```prisma
enum ProductStatus {
  ACTIVE
  INACTIVE
  OUT_OF_STOCK
  DISCONTINUED
  DRAFT
}
```

---

## Relationships Diagram

```
User
  ├── Order[] (1:N)
  └── Payment[] (1:N)

Order
  ├── User (N:1)
  ├── OrderItem[] (1:N)
  └── Payment (1:1)

OrderItem
  ├── Order (N:1)
  └── Product (N:1)

Product
  ├── Category? (N:1, optional)
  └── OrderItem[] (1:N)

Category
  ├── Category? (self-referential, N:1)
  ├── Category[] (self-referential, 1:N)
  └── Product[] (1:N)

Payment
  ├── Order (1:1)
  └── User (N:1)
```

---

## Indexes

### Primary Keys

- All models use UUID primary keys (`@id @default(uuid())`)

### Unique Indexes

- `User.email` - Unique email constraint
- `Product.sku` - Unique SKU constraint
- `Category.slug` - Unique slug constraint
- `Payment.orderId` - One payment per order
- `Payment.transactionId` - Unique transaction ID

### Foreign Key Indexes

- `Order.userId` - User order queries
- `OrderItem.orderId` - Order item queries
- `OrderItem.productId` - Product order history
- `Product.categoryId` - Category product queries

---

## Cascading Deletes

### Cascade Delete

- `User` → `Order` (when user is deleted, orders are deleted)
- `User` → `Payment` (when user is deleted, payments are deleted)
- `Order` → `OrderItem` (when order is deleted, items are deleted)
- `Order` → `Payment` (when order is deleted, payment is deleted)

### Set Null

- `Product.categoryId` (when category is deleted, product category is set to null)
- `Category.parentId` (when parent category is deleted, child parent is set to null)

---

## Data Types

### Decimal Precision

- `Product.price`: Decimal(10, 2) - Up to 9,999,999.99
- `Order.totalAmount`: Decimal(10, 2) - Up to 9,999,999.99
- `OrderItem.price`: Decimal(10, 2) - Up to 9,999,999.99
- `OrderItem.subtotal`: Decimal(10, 2) - Up to 9,999,999.99

### JSON Storage

- `Payment.rawResponse`: Stores provider-specific payment responses

### Arrays

- `Product.images`: Array of image URL strings

---

## Migration Commands

### Create Migration

```bash
npm run prisma:migrate
```

### Apply Migrations

```bash
npx prisma migrate deploy
```

### Reset Database (Development)

```bash
npx prisma migrate reset
```

### Generate Prisma Client

```bash
npm run prisma:generate
```

---

## Best Practices

1. **UUID Primary Keys**: All models use UUIDs for better distribution and security
2. **Timestamps**: All models include `createdAt` and `updatedAt` for auditing
3. **Soft Deletes**: Products use status-based soft deletes instead of hard deletes
4. **Price Snapshotting**: OrderItem prices are snapshotted to prevent price manipulation
5. **Cascade Deletes**: Related data is properly cleaned up when parent is deleted
6. **Indexes**: Foreign keys and unique fields are properly indexed
7. **Enums**: Status fields use enums for type safety

---

## Related Documentation

- [Prisma Schema File](../../prisma/schema.prisma)
- [Design Patterns](./design-patterns.md)
- [Algorithms](./algorithms.md)
