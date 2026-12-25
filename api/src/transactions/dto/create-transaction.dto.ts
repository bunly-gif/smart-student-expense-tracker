
import {
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  Max,
  MaxLength,
  ValidateNested,
} from 'class-validator'
import { Type } from 'class-transformer'

class AllocationDto {
  @IsInt()
  @Min(1)
  categoryId: number

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount: number
}

export class CreateTransactionDto {
  @IsString()
  description: string

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount: number

  @IsIn(['INCOME', 'EXPENSE'])
  type: 'INCOME' | 'EXPENSE'

  @IsDateString()
  date: string

  @IsOptional()
  @IsIn(['MANUAL', 'CSV_IMPORT'])
  source?: 'MANUAL' | 'CSV_IMPORT'

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AllocationDto)
  allocations: AllocationDto[]
}
