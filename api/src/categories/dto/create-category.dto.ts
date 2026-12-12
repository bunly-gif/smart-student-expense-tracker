
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export type CategoryType = 'INCOME' | 'EXPENSE';

export class CreateCategoryDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsIn(['INCOME', 'EXPENSE'])
  type: CategoryType;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsInt()
  userId: number;
}
