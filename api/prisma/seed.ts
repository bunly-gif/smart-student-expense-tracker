import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting database seed...');

  // 1. Create the fictional student account
  const passwordHash = await bcrypt.hash('Student123!', 10);

  const user = await prisma.user.upsert({
    where: { email: 'student@example.com' },
    update: { name: 'Alex Student' },
    create: {
      name: 'Alex Student',
      email: 'student@example.com',
      passwordHash,
    },
  });

  // 2. Create or reuse shared categories
  async function getCategory(name: string, type: 'INCOME' | 'EXPENSE') {
    const existing = await prisma.category.findFirst({
      where: {
        name,
        type,
        userId: null,
      },
    });

    if (existing) return existing;

    return prisma.category.create({
      data: {
        name,
        type,
        isDefault: true,
      },
    });
  }

  const salary = await getCategory('Salary', 'INCOME');
  const food = await getCategory('Food', 'EXPENSE');
  const transport = await getCategory('Transport', 'EXPENSE');
  const education = await getCategory('Education', 'EXPENSE');
  const shopping = await getCategory('Shopping', 'EXPENSE');
  const household = await getCategory('Household', 'EXPENSE');

  // 3. Remove previous demo records so the script can be rerun
  await prisma.goalContribution.deleteMany({
    where: { savingsGoal: { userId: user.id } },
  });

  await prisma.savingsGoal.deleteMany({
    where: { userId: user.id },
  });

  await prisma.budget.deleteMany({
    where: { userId: user.id },
  });

  await prisma.transaction.deleteMany({
    where: { userId: user.id },
  });

  await prisma.importBatch.deleteMany({
    where: { userId: user.id },
  });

  // 4. Create a monthly income transaction
  await prisma.transaction.create({
    data: {
      description: 'Part-time tutoring income',
      amount: '150.00',
      type: 'INCOME',
      date: new Date('2026-12-01'),
      userId: user.id,
      allocations: {
        create: [
          {
            amount: '150.00',
            categoryId: salary.id,
          },
        ],
      },
    },
  });

  // 5. Create expense transactions
  await prisma.transaction.create({
    data: {
      description: 'Lunch and groceries',
      amount: '20.00',
      type: 'EXPENSE',
      date: new Date('2026-12-02'),
      userId: user.id,
      allocations: {
        create: [
          { amount: '15.00', categoryId: food.id },
          { amount: '5.00', categoryId: household.id },
        ],
      },
    },
  });

  await prisma.transaction.create({
    data: {
      description: 'University transportation',
      amount: '4.00',
      type: 'EXPENSE',
      date: new Date('2026-12-03'),
      userId: user.id,
      allocations: {
        create: [
          { amount: '4.00', categoryId: transport.id },
        ],
      },
    },
  });

  await prisma.transaction.create({
    data: {
      description: 'Database textbook',
      amount: '18.00',
      type: 'EXPENSE',
      date: new Date('2026-12-04'),
      userId: user.id,
      allocations: {
        create: [
          { amount: '18.00', categoryId: education.id },
        ],
      },
    },
  });

  await prisma.transaction.create({
    data: {
      description: 'Clothing purchase',
      amount: '25.00',
      type: 'EXPENSE',
      date: new Date('2026-12-05'),
      userId: user.id,
      allocations: {
        create: [
          { amount: '25.00', categoryId: shopping.id },
        ],
      },
    },
  });

  // 6. Create monthly budgets
  await prisma.budget.createMany({
    data: [
      { amount: '100.00', month: new Date('2026-12-01'), userId: user.id, categoryId: food.id },
      { amount: '40.00', month: new Date('2026-12-01'), userId: user.id, categoryId: transport.id },
      { amount: '50.00', month: new Date('2026-12-01'), userId: user.id, categoryId: education.id },
      { amount: '60.00', month: new Date('2026-12-01'), userId: user.id, categoryId: shopping.id },
      { amount: '30.00', month: new Date('2026-12-01'), userId: user.id, categoryId: household.id },
    ],
  });

  // 7. Create a savings goal and contributions
  await prisma.savingsGoal.create({
    data: {
      title: 'New Laptop',
      description: 'Save money for a university laptop.',
      targetAmount: '800.00',
      deadline: new Date('2027-06-30'),
      userId: user.id,
      contributions: {
        create: [
          { amount: '50.00', date: new Date('2026-12-01'), note: 'First contribution' },
          { amount: '30.00', date: new Date('2026-12-08'), note: 'Second contribution' },
        ],
      },
    },
  });

  console.log('Database seed completed successfully!');
}

main()
  .catch((error) => {
    console.error('Error seeding database:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });