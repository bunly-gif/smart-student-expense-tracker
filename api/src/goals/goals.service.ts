
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateGoalDto } from './dto/create-goal.dto.js';
import { UpdateGoalDto } from './dto/update-goal.dto.js';
import { CreateContributionDto } from './dto/create-contribution.dto.js';

@Injectable()
export class GoalsService {
  constructor(private readonly prisma: PrismaService) {}

  private async formatGoal(goal: any) {
    const savedAmount = goal.contributions.reduce(
      (sum: number, item: any) => sum + Number(item.amount),
      0,
    );

    return {
      ...goal,
      savedAmount: Number(savedAmount.toFixed(2)),
      remainingAmount: Math.max(
        0,
        Number((Number(goal.targetAmount) - savedAmount).toFixed(2)),
      ),
      progressPercentage: Math.min(
        100,
        Number(((savedAmount / Number(goal.targetAmount)) * 100).toFixed(2)),
      ),
    };
  }

  async findAll(userId: number) {
    const goals = await this.prisma.savingsGoal.findMany({
      where: { userId },
      include: { contributions: { orderBy: { date: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });

    return Promise.all(goals.map((goal) => this.formatGoal(goal)));
  }

  async findOne(id: number, userId: number) {
    const goal = await this.prisma.savingsGoal.findFirst({
      where: { id, userId },
      include: { contributions: { orderBy: { date: 'desc' } } },
    });

    if (!goal) throw new NotFoundException('Savings goal not found');

    return this.formatGoal(goal);
  }

  async create(dto: CreateGoalDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: dto.userId },
    });

    if (!user) throw new NotFoundException('User not found');

    const goal = await this.prisma.savingsGoal.create({
      data: {
        title: dto.title,
        description: dto.description,
        targetAmount: dto.targetAmount,
        deadline: dto.deadline ? new Date(dto.deadline) : undefined,
        userId: dto.userId,
      },
      include: { contributions: true },
    });

    return this.formatGoal(goal);
  }

  async update(id: number, userId: number, dto: UpdateGoalDto) {
    await this.findOne(id, userId);

    const goal = await this.prisma.savingsGoal.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        targetAmount: dto.targetAmount,
        deadline: dto.deadline ? new Date(dto.deadline) : undefined,
      },
      include: { contributions: true },
    });

    return this.formatGoal(goal);
  }

  async addContribution(
    id: number,
    userId: number,
    dto: CreateContributionDto,
  ) {
    await this.findOne(id, userId);

    const goal = await this.prisma.savingsGoal.update({
      where: { id },
      data: {
        contributions: {
          create: {
            amount: dto.amount,
            note: dto.note,
          },
        },
      },
      include: { contributions: true },
    });

    return this.formatGoal(goal);
  }

  async remove(id: number, userId: number) {
    await this.findOne(id, userId);

    await this.prisma.savingsGoal.delete({
      where: { id },
    });

    return { message: 'Savings goal deleted successfully' };
  }
}
