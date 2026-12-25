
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

import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

type AuthenticatedRequest = Request & {
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
};

@Controller('categories')
@UseGuards(AuthGuard('jwt'))
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.categoriesService.findAll(request.user.id);
  }

  @Post()
  create(
    @Body() dto: CreateCategoryDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.categoriesService.create({
      ...dto,
      userId: request.user.id,
    });
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCategoryDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.categoriesService.update(id, request.user.id, dto);
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.categoriesService.remove(id, request.user.id);
  }
}
