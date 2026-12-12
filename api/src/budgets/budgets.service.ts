
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBudgetDto } from './dto/create-budget.dto.js';
import { UpdateBudgetDto } from './dto/update-budget.dto.js';

@Injectable()
export class BudgetsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: number) {
    return this.prisma.budget.findMany({
      where: { userId },
      include: { category: true },
      orderBy: { month: 'desc' },
    });
  }

  private async validateCategory(userId: number, categoryId: number) {
    const category = await this.prisma.category.findFirst({
      where: {
        id: categoryId,
        type: 'EXPENSE',
        OR: [{ userId: null }, { userId }],
      },
    });

    if (!category) {
      throw new BadRequestException(
        'Budget category must be an available expense category',
      );
    }
  }

  private normalizeMonth(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid budget month');
    }

    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  }

  async create(dto: CreateBudgetDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: dto.userId },
    });

    if (!user) throw new NotFoundException('User not found');

    await this.validateCategory(dto.userId, dto.categoryId);

    const month = this.normalizeMonth(dto.month);

    try {
      return await this.prisma.budget.create({
        data: {
          amount: dto.amount,
          month,
          userId: dto.userId,
          categoryId: dto.categoryId,
        },
        include: { category: true },
      });
    } catch (error) {
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A budget already exists for this category and month',
        );
      }
      throw error;
    }
  }

  async update(id: number, userId: number, dto: UpdateBudgetDto) {
    const existing = await this.prisma.budget.findFirst({
      where: { id, userId },
    });

    if (!existing) throw new NotFoundException('Budget not found');

    const month = dto.month
      ? this.normalizeMonth(dto.month)
      : existing.month;

    try {
      return await this.prisma.budget.update({
        where: { id },
        data: {
          amount: dto.amount,
          month,
        },
        include: { category: true },
      });
    } catch (error) {
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A budget already exists for this category and month',
        );
      }
      throw error;
    }
  }

  async remove(id: number, userId: number) {
    const existing = await this.prisma.budget.findFirst({
      where: { id, userId },
    });

    if (!existing) throw new NotFoundException('Budget not found');

    await this.prisma.budget.delete({ where: { id } });

    return { message: 'Budget deleted successfully' };
  }
}
