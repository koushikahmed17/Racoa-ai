const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

/**
 * Seed database with initial data
 */
async function main() {
  console.log('Starting database seeding...');

  // Clear existing data (optional - remove in production)
  console.log('Clearing existing data...');
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // Create admin user
  console.log('Creating admin user...');
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@raco.ai',
      password: adminPassword,
      role: 'ADMIN'
    }
  });
  console.log('Admin user created:', admin.email);

  // Create test user
  console.log('Creating test user...');
  const userPassword = await bcrypt.hash('user123', 10);
  const user = await prisma.user.create({
    data: {
      name: 'Test User',
      email: 'user@raco.ai',
      password: userPassword,
      role: 'USER'
    }
  });
  console.log('Test user created:', user.email);

  // Create categories
  console.log('Creating categories...');
  const electronics = await prisma.category.create({
    data: {
      name: 'Electronics',
      slug: 'electronics',
      description: 'Electronic devices and gadgets'
    }
  });

  const smartphones = await prisma.category.create({
    data: {
      name: 'Smartphones',
      slug: 'smartphones',
      description: 'Mobile phones and accessories',
      parentId: electronics.id
    }
  });

  const laptops = await prisma.category.create({
    data: {
      name: 'Laptops',
      slug: 'laptops',
      description: 'Portable computers',
      parentId: electronics.id
    }
  });

  console.log('Categories created');

  // Create products
  console.log('Creating products...');
  const product1 = await prisma.product.create({
    data: {
      name: 'iPhone 15 Pro',
      description: 'Latest iPhone with advanced features',
      sku: 'IPHONE-15-PRO',
      price: 999.99,
      stock: 50,
      status: 'ACTIVE',
      categoryId: smartphones.id,
      images: ['iphone-15-pro.jpg']
    }
  });

  const product2 = await prisma.product.create({
    data: {
      name: 'MacBook Pro 16"',
      description: 'Powerful laptop for professionals',
      sku: 'MBP-16-2024',
      price: 2499.99,
      stock: 30,
      status: 'ACTIVE',
      categoryId: laptops.id,
      images: ['macbook-pro-16.jpg']
    }
  });

  console.log('Products created');

  // Create sample order
  console.log('Creating sample order...');
  const order = await prisma.order.create({
    data: {
      userId: user.id,
      status: 'PENDING',
      subtotal: 999.99,
      tax: 99.99,
      total: 1099.98,
      shippingAddress: '123 Main St, City, Country',
      billingAddress: '123 Main St, City, Country',
      orderItems: {
        create: [
          {
            productId: product1.id,
            quantity: 1,
            price: 999.99,
            subtotal: 999.99
          }
        ]
      }
    }
  });

  console.log('Sample order created');

  // Create sample payment
  console.log('Creating sample payment...');
  await prisma.payment.create({
    data: {
      orderId: order.id,
      userId: user.id,
      amount: 1099.98,
      currency: 'USD',
      status: 'COMPLETED',
      provider: 'STRIPE',
      transactionId: 'tx_test_123456',
      paymentMethod: 'card'
    }
  });

  console.log('Sample payment created');
  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });








