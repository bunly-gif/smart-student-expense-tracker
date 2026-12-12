
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { parse } from 'csv-parse/sync';
import {
  CategoryType,
  TransactionType,
} from '../generated/prisma/client.js';

export type UploadedCsvFile = {
  originalname: string;
  buffer: Buffer;
};

@Injectable()
export class ImportsService {
  constructor(private readonly prisma: PrismaService) {}

  async importCsv(userId: number, file: UploadedCsvFile) {
    if (!file) {
      throw new BadRequestException('Please upload a CSV file');
    }

    if (!file.originalname.toLowerCase().endsWith('.csv')) {
      throw new BadRequestException('Only CSV files are supported');
    }

    if (file.buffer.length > 5 * 1024 * 1024) {
      throw new BadRequestException('CSV file must be smaller than 5 MB');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const batch = await this.prisma.importBatch.create({
      data: {
        fileName: file.originalname,
        userId,
        status: 'PROCESSING',
      },
    });

    try {
      const rows = parse(file.buffer, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
        bom: true,
      }) as Record<string, string>[];

      if (!rows.length) {
        throw new BadRequestException(
          'CSV file contains no transactions',
        );
      }

      const required = [
        'Date',
        'Description',
        'Amount',
        'Type',
        'Category',
      ];

      const headers = Object.keys(rows[0]);

      for (const column of required) {
        if (!headers.includes(column)) {
          throw new BadRequestException(
            `Missing required CSV column: ${column}`,
          );
        }
      }

      let importedRows = 0;
      let skippedRows = 0;

      for (const [index, row] of rows.entries()) {
        const description = row.Description?.trim();
        const amount = Number(row.Amount);
        const rawType = row.Type?.trim().toUpperCase();
        const categoryName = row.Category?.trim();
        const date = new Date(row.Date);

        // Validate transaction type
        if (
          rawType !== 'INCOME' &&
          rawType !== 'EXPENSE'
        ) {
          throw new BadRequestException(
            `Invalid transaction type on CSV row ${index + 2}`,
          );
        }

        const type = rawType as TransactionType;
        const categoryType = rawType as CategoryType;

        // Validate transaction fields
        if (
          !description ||
          !categoryName ||
          !Number.isFinite(amount) ||
          amount <= 0 ||
          Number.isNaN(date.getTime())
        ) {
          throw new BadRequestException(
            `Invalid transaction data on CSV row ${index + 2}`,
          );
        }

        // Find a category available to this user
        const category = await this.prisma.category.findFirst({
          where: {
            name: categoryName,
            type: categoryType,
            OR: [
              { userId: null },
              { userId },
            ],
          },
        });

        if (!category) {
          throw new BadRequestException(
            `Category "${categoryName}" is unavailable on CSV row ${index + 2}`,
          );
        }

        // Check for an existing matching transaction
        const duplicate = await this.prisma.transaction.findFirst({
          where: {
            userId,
            description,
            amount,
            type,
            date,
          },
        });

        if (duplicate) {
          skippedRows++;
          continue;
        }

        // Create transaction and allocation together
        await this.prisma.transaction.create({
          data: {
            description,
            amount,
            type,
            date,
            source: 'CSV_IMPORT',
            userId,
            importBatchId: batch.id,
            allocations: {
              create: {
                amount,
                categoryId: category.id,
              },
            },
          },
        });

        importedRows++;
      }

      const completedBatch = await this.prisma.importBatch.update({
        where: { id: batch.id },
        data: {
          status: 'COMPLETED',
          totalRows: rows.length,
          importedRows,
        },
        include: {
          transactions: {
            include: {
              allocations: {
                include: { category: true },
              },
            },
          },
        },
      });

      return {
        ...completedBatch,
        skippedRows,
      };
    } catch (error) {
      await this.prisma.importBatch.update({
        where: { id: batch.id },
        data: { status: 'FAILED' },
      });

      throw error;
    }
  }

  async findAll(userId: number) {
    return this.prisma.importBatch.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}

