
import {
  IsDateString,
  IsInt,
  IsNumber,
  Min,
} from 'class-validator';

export class CreateBudgetDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount: number;

  @IsDateString()
  month: string;

  @IsInt()
  @Min(1)
  userId: number;

  @IsInt()
  @Min(1)
  categoryId: number;
}
