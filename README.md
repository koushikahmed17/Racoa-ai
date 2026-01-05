# Raco AI E-commerce API

A robust, scalable e-commerce REST API built with Express.js, Prisma, and PostgreSQL, following Clean Architecture principles and SOLID design patterns. Features include multi-provider payment integration (Stripe, bKash), product management, order processing, and intelligent product recommendations.

## Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Setup Instructions](#setup-instructions)
- [Environment Configuration](#environment-configuration)
- [Key Features & Architecture](#key-features--architecture)
- [OOP Concepts Implementation](#oop-concepts-implementation)
- [Data Structures & Algorithms](#data-structures--algorithms)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Scripts](#scripts)

## Features

- **User Authentication & Authorization**: JWT-based authentication with role-based access control (Admin/User)
- **Product Management**: CRUD operations for products with category hierarchy support
- **Order Management**: Complete order lifecycle with status tracking
- **Multi-Provider Payment System**: Integrated payment processing with Stripe and bKash using Strategy Pattern
- **Product Recommendations**: Intelligent product recommendations based on category tree traversal
- **Caching**: Redis-based caching for improved performance
- **Webhook Support**: Secure webhook handling for payment providers
- **Input Validation**: Joi-based request validation
- **Error Handling**: Centralized error handling with custom error classes
- **Logging**: Winston-based structured logging
- **Security**: Helmet, CORS, rate limiting, and password hashing

## Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **PostgreSQL** >= 14.0
- **Redis** (for caching, optional but recommended)
- **Stripe Account** (for payment processing)
- **bKash Merchant Account** (for payment processing, optional)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Raco-Ai
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

#### Create PostgreSQL Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE raco_backend;

# Exit psql
\q
```

#### Run Migrations

```bash
# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# (Optional) Seed initial data
npm run db:seed
```

### 4. Environment Configuration

Copy the `.env.example` file to `.env` and configure all required environment variables (see [Environment Configuration](#environment-configuration) section below).

### 5. Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

### 6. Verify Installation

```bash
# Check if server is running
curl http://localhost:3000/api/health

# Or visit in browser
http://localhost:3000/api/health
```

## Environment Configuration

Create a `.env` file in the root directory with the following variables:

### Database Configuration

```env
# PostgreSQL Database
DATABASE_URL="postgresql://username:password@localhost:5432/raco_backend?schema=public"
```

### Server Configuration

```env
# Server Port
PORT=3000

# Base URL (for webhooks and redirects)
BASE_URL=http://localhost:3000

# JWT Secret (generate a strong random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
```

### Redis Configuration (Optional but Recommended)

```env
# Redis Connection (for caching)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Or use Upstash Redis (cloud)
UPSTASH_REDIS_REST_URL=https://your-redis-instance.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-redis-token
```

### Stripe Configuration

```env
# Stripe API Keys
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Stripe Mode (test or live)
STRIPE_MODE=test
```

**How to get Stripe credentials:**

1. Sign up at [Stripe Dashboard](https://dashboard.stripe.com)
2. Go to Developers → API Keys
3. Copy your **Secret Key** (starts with `sk_test_` or `sk_live_`)
4. Copy your **Publishable Key** (starts with `pk_test_` or `pk_live_`)
5. For webhooks, go to Developers → Webhooks → Add endpoint
6. Use your ngrok URL (for local testing) or production domain: `https://your-domain.com/api/webhooks/stripe`
7. Copy the **Signing Secret** (starts with `whsec_`)

### bKash Configuration (Optional)

```env
# bKash API Credentials
BKASH_APP_KEY=your_bkash_app_key
BKASH_APP_SECRET=your_bkash_app_secret
BKASH_USERNAME=your_bkash_username
BKASH_PASSWORD=your_bkash_password

# bKash Mode (sandbox or live)
BKASH_MODE=sandbox

# bKash Callback URL
BKASH_CALLBACK_URL=http://localhost:3000/api/webhooks/bkash
```

**How to get bKash credentials:**

1. Register for a bKash merchant account
2. Access the bKash Developer Portal
3. Create an application (sandbox for testing, production for live)
4. Get your **App Key**, **App Secret**, **Username**, and **Password**
5. Configure the callback URL with bKash support team

### Logging Configuration

```env
# Log Level (error, warn, info, debug)
LOG_LEVEL=info

# Log Directory
LOG_DIR=./logs
```

### Security Configuration

```env
# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Key Features & Architecture

### Clean Architecture

The project follows Clean Architecture principles with clear separation of concerns:

- **Presentation Layer**: Controllers, Routes, DTOs handle HTTP requests and responses
- **Business Logic Layer**: Services, Entities, and Algorithms contain core business logic
- **Data Access Layer**: Repositories abstract database operations
- **Database Layer**: PostgreSQL database managed by Prisma ORM

### SOLID Principles

- **Single Responsibility**: Each class has one reason to change (e.g., OrderCalculator only calculates totals, StockReducer only manages stock)
- **Open/Closed**: Payment strategies are open for extension (new providers) but closed for modification
- **Liskov Substitution**: All payment strategies can be used interchangeably via the IPaymentStrategy interface
- **Interface Segregation**: Focused interfaces like IPaymentStrategy contain only relevant methods
- **Dependency Inversion**: Services depend on abstractions (interfaces) rather than concrete implementations

## OOP Concepts Implementation

### Classes and Encapsulation

The project extensively uses classes to encapsulate data and behavior. Entity classes like `Order`, `Product`, `Payment`, and `User` encapsulate domain logic within their methods, ensuring data integrity and business rule enforcement.

### Inheritance

Payment strategies (`StripeStrategy`, `BkashStrategy`) inherit from a common `IPaymentStrategy` interface, allowing polymorphic behavior where different payment providers can be used interchangeably through the same interface.

### Polymorphism

The Strategy Pattern implementation demonstrates polymorphism, where `PaymentContext` can work with any payment strategy implementation without knowing the specific provider type, enabling runtime selection of payment methods.

### Abstraction

Interfaces like `IPaymentStrategy`, `IRepository`, and `ICacheService` provide abstraction layers, allowing the system to depend on contracts rather than concrete implementations, making the code more flexible and testable.

### Composition

The `Order` entity composes `OrderItem` entities, and services compose repositories, demonstrating composition over inheritance principles for building complex objects from simpler ones.

### Encapsulation with Private Methods

Classes use private methods (prefixed with `_`) to hide internal implementation details, exposing only necessary public APIs, as seen in `CategoryTreeTraversal` and entity classes.

### Static Methods

Utility classes like `OrderCalculator` and `TaxCalculator` use static methods to provide stateless, reusable calculation functions that don't require instantiation.

### Singleton Pattern

The `CacheService` implements the Singleton pattern to ensure only one Redis connection instance exists throughout the application lifecycle, optimizing resource usage.

## Data Structures & Algorithms

### Depth-First Search (DFS)

The `CategoryTreeTraversal` class implements DFS algorithm to traverse the hierarchical category tree structure. This algorithm recursively visits each category node and its children, collecting all descendant category IDs. DFS is used when fetching products by category to include products from all subcategories, enabling hierarchical product browsing and recommendations.

### Deterministic Algorithms

The `OrderCalculator` class implements deterministic calculation algorithms that always produce the same output for the same input. These pure functions calculate order subtotals, taxes, and totals using mathematical operations without side effects, ensuring predictable and testable order pricing logic.

### Tree Data Structure

The category system uses a tree data structure where categories can have parent-child relationships. The `TreeNode` class represents nodes in this tree, and the `CategoryTreeService` builds and manages this hierarchical structure, enabling efficient category navigation and product organization.

### Caching Algorithms

The `CategoryCacheService` implements caching strategies using Redis to store frequently accessed category tree structures. This reduces database queries and improves response times for category-related operations, demonstrating the use of caching as a performance optimization algorithm.

### Stock Management Algorithms

The `StockReducer` class implements deterministic algorithms for managing product inventory. It calculates available stock, validates stock availability before order creation, and reduces stock quantities after successful payments, ensuring data consistency and preventing overselling.

### Search and Filter Algorithms

Product repositories implement efficient search and filtering algorithms that query the database with optimized Prisma queries, supporting pagination, sorting, and complex filtering conditions for product listings.

### Transaction Management

The system uses database transaction algorithms to ensure atomicity when processing orders and payments. Multiple database operations are grouped into transactions, ensuring all-or-nothing execution, maintaining data integrity during complex operations like order creation with multiple items and payment processing.

## API Documentation

Detailed API documentation is available in the `docs/api/` directory:

- [Authentication API](./docs/api/authentication.md)
- [Products API](./docs/api/products.md)
- [Orders API](./docs/api/orders.md)
- [Payments API](./docs/api/payments.md)

### Postman Collection

A complete Postman collection is available in `docs/postman/collection.json`. Import this collection to test all API endpoints.

## Testing

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run unit tests only
npm run test:unit

# Run integration tests only
npm run test:integration
```

### Test Coverage

The project includes comprehensive test coverage for:

- Unit tests for entities, algorithms, and services
- Integration tests for API endpoints
- Webhook handler tests
- Payment strategy tests

## Scripts

### Development Scripts

```bash
# Start development server with auto-reload
npm run dev

# Start production server
npm start
```

### Database Scripts

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Open Prisma Studio (database GUI)
npm run prisma:studio

# Seed database
npm run db:seed
```

### Code Quality Scripts

```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format
```

## Project Structure

```
Raco-Ai/
├── src/
│   ├── algorithms/          # DSA implementations (DFS, calculations)
│   ├── config/              # Configuration files
│   ├── constants/           # Application constants
│   ├── controllers/         # Request handlers
│   ├── core/                # Domain entities and value objects
│   ├── dto/                 # Data Transfer Objects
│   ├── middleware/          # Express middleware
│   ├── repositories/        # Data access layer
│   ├── routes/              # API routes
│   ├── services/            # Business logic layer
│   ├── utils/               # Utility functions
│   └── validators/          # Input validation schemas
├── prisma/                  # Database schema and migrations
├── tests/                   # Test files
├── docs/                    # Documentation
└── scripts/                 # Utility scripts
```

**Built with ❤️ using Express.js, Prisma, and Clean Architecture principles**
