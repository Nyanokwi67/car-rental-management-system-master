import { 
  IsDateString, 
  IsInt, 
  IsNotEmpty, 
  IsOptional, 
  Min 
} from 'class-validator';

export class CreateReservationDto {
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  car_id: number;

  @IsInt()
  @Min(1)
  @IsNotEmpty()
  customer_id: number;

  @IsDateString()
  @IsNotEmpty()
  reservation_date: string;

  @IsDateString()
  @IsNotEmpty()
  pickup_date: string;

  @IsDateString()
  @IsNotEmpty()
  return_date: string;
}