
import {
  Controller,
  Get,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
  ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ImportsService } from './imports.service.js';

@Controller('imports')
export class ImportsController {
  constructor(
    private readonly importsService: ImportsService,
  ) {}

  @Get()
  findAll(
    @Query('userId', ParseIntPipe) userId: number,
  ) {
    return this.importsService.findAll(userId);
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
    @Query('userId', ParseIntPipe) userId: number,
    @UploadedFile() file: {
      originalname: string;
      buffer: Buffer;
    },
  ) {
    return this.importsService.importCsv(userId, file);
  }
}
