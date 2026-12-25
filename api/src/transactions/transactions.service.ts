
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTransactionDto } from './dto/create-transaction.dto.js';
import { UpdateTransactionDto } from './dto/update-transaction.dto.js';

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: number) {
    return this.prisma.transaction.findMany({
      where: { userId },
      include: {
        allocations: { include: { category: true } },
      },
      orderBy: { date: 'desc' },
    });
  }

  async findOne(id: number, userId: number) {
    const transaction = await this.prisma.transaction.findFirst({
      where: { id, userId },
      include: {
        allocations: { include: { category: true } },
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  private async validateAllocations(
    userId: number,
    type: 'INCOME' | 'EXPENSE',
    amount: number,
    allocations: { categoryId: number; amount: number }[],
  ) {
    if (!allocations?.length) {
      throw new BadRequestException('At least one allocation is required');
    }

    const totalCents = Math.round(amount * 100);
    const allocationCents = allocations.reduce(
      (sum, item) => sum + Math.round(item.amount * 100),
      0,
    );

    if (totalCents !== allocationCents) {
      throw new BadRequestException(
        'Allocation amounts must equal the transaction amount',
      );
    }

    const categoryIds = allocations.map((item) => item.categoryId);

    if (new Set(categoryIds).size !== categoryIds.length) {
      throw new BadRequestException(
        'A category can only appear once per transaction',
      );
    }

    const categories = await this.prisma.category.findMany({
      where: {
        id: { in: categoryIds },
        type,
        OR: [{ userId: null }, { userId }],
      },
    });

    if (categories.length !== categoryIds.length) {
      throw new BadRequestException(
        'One or more categories are invalid or unavailable',
      );
    }
  }

  async create(dto: CreateTransactionDto, userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.validateAllocations(
      userId,
      dto.type,
      dto.amount,
      dto.allocations,
    );

    return this.prisma.transaction.create({
      data: {
        description: dto.description,
        notes: dto.notes,
        amount: dto.amount,
        type: dto.type,
        date: new Date(dto.date),
        source: dto.source ?? 'MANUAL',
        userId,
        allocations: {
          create: dto.allocations.map((item) => ({
            amount: item.amount,
            categoryId: item.categoryId,
          })),
        },
      },
      include: {
        allocations: { include: { category: true } },
      },
    });
  }

  async update(
    id: number,
    userId: number,
    dto: UpdateTransactionDto,
  ) {
    const existing = await this.findOne(id, userId);

    const type = dto.type ?? existing.type;
    const amount = dto.amount ?? Number(existing.amount);

    const allocations = dto.allocations ??
      existing.allocations.map((item) => ({
        categoryId: item.categoryId,
        amount: Number(item.amount),
      }));

    await this.validateAllocations(userId, type, amount, allocations);

    return this.prisma.$transaction(async (tx) => {
      if (dto.allocations) {
        await tx.transactionAllocation.deleteMany({
          where: { transactionId: id },
        });
      }

      return tx.transaction.update({
        where: { id },
        data: {
          description: dto.description,
          notes: dto.notes,
          amount: dto.amount,
          type: dto.type,
          date: dto.date ? new Date(dto.date) : undefined,
          allocations: dto.allocations
            ? {
                create: dto.allocations.map((item) => ({
                  amount: item.amount,
                  categoryId: item.categoryId,
                })),
              }
            : undefined,
        },
        include: {
          allocations: { include: { category: true } },
        },
      });
    });
  }

  async remove(id: number, userId: number) {
    await this.findOne(id, userId);

    await this.prisma.transaction.delete({
      where: { id },
    });

    return { message: 'Transaction deleted successfully' };
  }
}
