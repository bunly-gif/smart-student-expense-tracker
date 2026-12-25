
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';

import { GoalsService } from './goals.service.js';
import { CreateGoalDto } from './dto/create-goal.dto.js';
import { UpdateGoalDto } from './dto/update-goal.dto.js';
import { CreateContributionDto } from './dto/create-contribution.dto.js';

type AuthenticatedRequest = Request & {
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
};

@Controller('goals')
@UseGuards(AuthGuard('jwt'))
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.goalsService.findAll(request.user.id);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.goalsService.findOne(id, request.user.id);
  }

  @Post()
  create(
    @Body() dto: CreateGoalDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.goalsService.create({
      ...dto,
      userId: request.user.id,
    });
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateGoalDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.goalsService.update(id, request.user.id, dto);
  }

  @Post(':id/contributions')
  addContribution(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateContributionDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.goalsService.addContribution(
      id,
      request.user.id,
      dto,
    );
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.goalsService.remove(id, request.user.id);
  }
}
