
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: number) {
    return this.prisma.category.findMany({
      where: {
        OR: [{ userId: null }, { userId }],
      },
      orderBy: [{ isDefault: 'desc' }, { name: 'asc' }],
    });
  }

  async create(dto: CreateCategoryDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: dto.userId },
    });

    if (!user) throw new NotFoundException('User not found');

    const existing = await this.prisma.category.findFirst({
      where: {
        name: dto.name,
        type: dto.type,
        userId: dto.userId,
      },
    });

    if (existing) {
      throw new ConflictException('Category already exists');
    }

    return this.prisma.category.create({
      data: {
        name: dto.name,
        type: dto.type,
        icon: dto.icon,
        userId: dto.userId,
        isDefault: false,
      },
    });
  }

  async update(id: number, userId: number, dto: UpdateCategoryDto) {
    const category = await this.prisma.category.findFirst({
      where: { id, userId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (dto.name || dto.type) {
      const duplicate = await this.prisma.category.findFirst({
        where: {
          id: { not: id },
          userId,
          name: dto.name ?? category.name,
          type: dto.type ?? category.type,
        },
      });

      if (duplicate) {
        throw new ConflictException('Category already exists');
      }
    }

    return this.prisma.category.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number, userId: number) {
    const category = await this.prisma.category.findFirst({
      where: { id, userId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const usage = await this.prisma.transactionAllocation.count({
      where: { categoryId: id },
    });

    const budgets = await this.prisma.budget.count({
      where: { categoryId: id },
    });

    if (usage > 0 || budgets > 0) {
      throw new BadRequestException(
        'Cannot delete a category that is used by transactions or budgets',
      );
    }

    await this.prisma.category.delete({ where: { id } });

    return { message: 'Category deleted successfully' };
  }
}
