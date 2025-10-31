import { IsNumber, IsDateString } from 'class-validator';

export class CreateRentalDto {
  @IsNumber()
  car_id: number;

  @IsNumber()
  customer_id: number;

  @IsDateString()
  rental_start_date: Date;

  @IsDateString()
  rental_end_date: Date;

  @IsNumber()
  total_amount: number;
}
