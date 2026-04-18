import { PrismaClient } from '@prisma/client';
import bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  await prisma.transaction.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcryptjs.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      email: 'test@example.com',
      name: 'Test User',
      password: hashedPassword,
    },
  });

  const salaryCategory = await prisma.category.create({
    data: {
      name: 'Salary',
      type: 'INCOME',
      userId: user.id,
      color: '#22C55E',
    },
  });

  const foodCategory = await prisma.category.create({
    data: {
      name: 'Food',
      type: 'EXPENSE',
      userId: user.id,
      color: '#EF4444',
    },
  });

  const transportCategory = await prisma.category.create({
    data: {
      name: 'Transport',
      type: 'EXPENSE',
      userId: user.id,
      color: '#3B82F6',
    },
  });

  await prisma.transaction.create({
    data: {
      amount: 5000,
      description: 'Monthly salary',
      type: 'INCOME',
      userId: user.id,
      categoryId: salaryCategory.id,
      date: new Date('2024-04-01'),
    },
  });

  await prisma.transaction.create({
    data: {
      amount: 50,
      description: 'Lunch',
      type: 'EXPENSE',
      userId: user.id,
      categoryId: foodCategory.id,
    },
  });

  await prisma.transaction.create({
    data: {
      amount: 25,
      description: 'Bus fare',
      type: 'EXPENSE',
      userId: user.id,
      categoryId: transportCategory.id,
    },
  });

  console.log('Database seeded successfully');
}

main()
  .catch((error) => {
    console.error('Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
