# Algorithms Documentation

## Overview

This document describes the deterministic algorithms implemented in the system. All algorithms are pure functions with no side effects, making them easily testable and reusable.

---

## Order Calculation Algorithms

### Location

`src/algorithms/calculation/OrderCalculator.js`

### Purpose

Calculate order totals and subtotals deterministically.

---

### 1. calculateSubtotal

Calculate subtotal for a single order item.

**Formula:**

```
subtotal = price × quantity
```

**Function Signature:**

```javascript
function calculateSubtotal(price, quantity) → number
```

**Parameters:**

- `price` (number): Product price (must be >= 0)
- `quantity` (number): Item quantity (must be > 0, integer)

**Returns:**

- `number`: Subtotal rounded to 2 decimal places

**Validation:**

- Throws error if price < 0
- Throws error if quantity is not a positive integer

**Example:**

```javascript
const subtotal = calculateSubtotal(99.99, 2);
// Returns: 199.98
```

**Usage:**

- Used in `OrderItem` entity for subtotal calculation
- Used in order creation process

---

### 2. calculateTotal

Calculate total amount for an order from multiple items.

**Formula:**

```
total = sum of all item subtotals
```

**Function Signature:**

```javascript
function calculateTotal(items) → number
```

**Parameters:**

- `items` (Array<Object>): Array of items with `price` and `quantity`
  - `price` (number): Product price
  - `quantity` (number): Item quantity

**Returns:**

- `number`: Total amount rounded to 2 decimal places

**Validation:**

- Throws error if items is not an array
- Throws error if items array is empty
- Throws error if any item lacks valid price/quantity

**Example:**

```javascript
const items = [
  { price: 99.99, quantity: 2 },
  { price: 50.0, quantity: 1 }
];

const total = calculateTotal(items);
// Returns: 249.98
```

**Usage:**

- Used in `Order` entity for total calculation
- Used in order creation process

---

## Stock Management Algorithms

### Location

`src/algorithms/stockManagement/StockReducer.js`

### Purpose

Safely manage stock reduction with validation and transaction support.

---

### 1. validateStockAvailability

Validate stock availability for multiple products before reduction.

**Function Signature:**

```javascript
function validateStockAvailability(products) → {isValid: boolean, errors: string[]}
```

**Parameters:**

- `products` (Array<Object>): Array of products with:
  - `stock` (number): Current stock level
  - `quantity` (number): Requested quantity
  - `productId` (string): Product ID (for error messages)
  - `name` (string): Product name (for error messages)

**Returns:**

- `Object`:
  - `isValid` (boolean): True if all products have sufficient stock
  - `errors` (string[]): Array of error messages

**Validation Rules:**

1. Products must be an array
2. Array cannot be empty
3. Each product must have valid stock and quantity
4. Stock cannot be negative
5. Quantity must be a positive integer
6. Stock must be >= quantity

**Example:**

```javascript
const products = [
  { productId: '1', name: 'Product A', stock: 10, quantity: 5 },
  { productId: '2', name: 'Product B', stock: 3, quantity: 5 }
];

const validation = validateStockAvailability(products);
// Returns: {
//   isValid: false,
//   errors: ['Insufficient stock for product Product B. Available: 3, Requested: 5']
// }
```

**Usage:**

- Used before order creation
- Used before stock reduction

---

### 2. reduceStock

Calculate new stock levels after reduction (pure function, no mutations).

**Function Signature:**

```javascript
function reduceStock(products) → Array<Object>
```

**Parameters:**

- `products` (Array<Object>): Same as validateStockAvailability

**Returns:**

- `Array<Object>`: Array of products with `newStock` property added

**Formula:**

```
newStock = currentStock - quantity
```

**Validation:**

- Calls `validateStockAvailability` first
- Throws error if validation fails

**Example:**

```javascript
const products = [
  { productId: '1', stock: 10, quantity: 3 },
  { productId: '2', stock: 5, quantity: 2 }
];

const reduced = reduceStock(products);
// Returns: [
//   { productId: '1', stock: 10, quantity: 3, newStock: 7 },
//   { productId: '2', stock: 5, quantity: 2, newStock: 3 }
// ]
```

**Usage:**

- Used to calculate new stock levels
- Pure function (doesn't mutate input)

---

### 3. prepareStockReduction

Prepare stock reduction data for database update.

**Function Signature:**

```javascript
function prepareStockReduction(products) → Array<Object>
```

**Parameters:**

- `products` (Array<Object>): Same as validateStockAvailability

**Returns:**

- `Array<Object>`: Array of update operations:
  ```javascript
  [
    { productId: '1', newStock: 7 },
    { productId: '2', newStock: 3 }
  ];
  ```

**Usage:**

- Used in transaction-based stock reduction
- Returns data ready for Prisma update

**Example:**

```javascript
const products = [
  { productId: '1', stock: 10, quantity: 3 },
  { productId: '2', stock: 5, quantity: 2 }
];

const updates = prepareStockReduction(products);
// Returns: [
//   { productId: '1', newStock: 7 },
//   { productId: '2', newStock: 3 }
// ]
```

---

## DFS (Depth-First Search) Algorithms

### Location

`src/algorithms/dfs/CategoryTreeTraversal.js`

### Purpose

Traverse hierarchical category tree for product recommendations.

---

### 1. getAllDescendantIds

Get all descendant category IDs using DFS traversal.

**Function Signature:**

```javascript
static getAllDescendantIds(startNode, includeSelf = true) → Array<string>
```

**Parameters:**

- `startNode` (TreeNode): Starting node for traversal
- `includeSelf` (boolean): Include starting node ID (default: true)

**Returns:**

- `Array<string>`: Array of category IDs (self + all descendants)

**Algorithm:**

1. If `includeSelf`, add starting node ID
2. Recursively traverse all children
3. Add each child ID to result
4. Recursively traverse child's descendants

**Example:**

```
Category Tree:
Electronics
  ├── Computers
  │     └── Laptops
  └── Phones

getAllDescendantIds(Electronics) →
  ['electronics-id', 'computers-id', 'laptops-id', 'phones-id']
```

**Usage:**

- Used for category-based product recommendations
- Finds all products in category and subcategories

---

### 2. findNodeById

Find a node by ID using DFS.

**Function Signature:**

```javascript
static findNodeById(rootNode, targetId) → TreeNode|null
```

**Parameters:**

- `rootNode` (TreeNode): Root node to start search
- `targetId` (string): ID to find

**Returns:**

- `TreeNode|null`: Found node or null

**Algorithm:**

1. Check if current node matches target
2. If not, search in children recursively
3. Return first match or null

---

### 3. getPath

Get category path from root to target.

**Function Signature:**

```javascript
static getPath(rootNodes, targetId) → Array<string>
```

**Parameters:**

- `rootNodes` (Array<TreeNode>): Array of root nodes
- `targetId` (string): Target category ID

**Returns:**

- `Array<string>`: Path of category IDs from root to target

**Example:**

```
Path: Electronics → Computers → Laptops
getPath([Electronics], 'laptops-id') →
  ['electronics-id', 'computers-id', 'laptops-id']
```

---

### 4. getLevelOrder

Get level-order traversal (breadth-first).

**Function Signature:**

```javascript
static getLevelOrder(rootNode) → Array<Array<TreeNode>>
```

**Returns:**

- `Array<Array<TreeNode>>`: Array of levels, each containing nodes at that depth

**Example:**

```
Level 0: [Electronics]
Level 1: [Computers, Phones]
Level 2: [Laptops]
```

---

## Algorithm Characteristics

### Deterministic

- Same input always produces same output
- No random elements
- No external dependencies

### Pure Functions

- No side effects
- No database calls
- No external service calls
- No mutations

### Testable

- Easy to unit test
- No mocking required
- Fast execution

### Reusable

- Can be used across different services
- Not tied to specific controllers
- Independent of business logic

---

## Usage Examples

### Order Calculation

```javascript
const { calculateSubtotal, calculateTotal } = require('./algorithms/calculation/OrderCalculator');

// Calculate item subtotal
const itemSubtotal = calculateSubtotal(99.99, 2); // 199.98

// Calculate order total
const orderTotal = calculateTotal([
  { price: 99.99, quantity: 2 },
  { price: 50.0, quantity: 1 }
]); // 249.98
```

### Stock Management

```javascript
const {
  validateStockAvailability,
  prepareStockReduction
} = require('./algorithms/stockManagement/StockReducer');

// Validate stock
const validation = validateStockAvailability([
  { productId: '1', name: 'Product A', stock: 10, quantity: 5 }
]);

if (validation.isValid) {
  // Prepare for database update
  const updates = prepareStockReduction(products);
  // Update database with updates array
}
```

### Category Traversal

```javascript
const CategoryTreeTraversal = require('./algorithms/dfs/CategoryTreeTraversal');

// Get all descendant IDs
const categoryIds = CategoryTreeTraversal.getAllDescendantIds(categoryNode);

// Find products in category and all subcategories
const products = await productRepository.findByCategoryIds(categoryIds);
```

---

## Testing

All algorithms have comprehensive unit tests:

- `tests/unit/algorithms/OrderCalculator.test.js`
- `tests/unit/algorithms/StockReducer.test.js`
- `tests/unit/algorithms/CategoryTreeTraversal.test.js`

---

## Related Documentation

- [Design Patterns](./design-patterns.md)
- [Database Schema](./database-schema.md)
- [API Documentation](../api/)
