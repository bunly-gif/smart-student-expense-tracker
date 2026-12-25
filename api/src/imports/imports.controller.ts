
import {
  Controller,
  Get,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';

import { ImportsService } from './imports.service.js';

type AuthenticatedRequest = Request & {
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
};

@Controller('imports')
@UseGuards(AuthGuard('jwt'))
export class ImportsController {
  constructor(
    private readonly importsService: ImportsService,
  ) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.importsService.findAll(request.user.id);
  }

  @Post('csv')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    }),
  )
  importCsv(
    @Req() request: AuthenticatedRequest,
    @UploadedFile()
    file: {
      originalname: string;
      buffer: Buffer;
    },
  ) {
    return this.importsService.importCsv(request.user.id, file);
  }
}
