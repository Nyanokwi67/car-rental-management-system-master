import { PartialType } from '@nestjs/mapped-types';
import { CreateReservationDto } from './create-reservation.dto';
import { 
  IsDateString, 
  IsInt, 
  IsOptional, 
  Min 
} from 'class-validator';

export class UpdateReservationDto extends PartialType(CreateReservationDto) {
  @IsOptional()
  @IsInt()
  @Min(1)
  car_id?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  customer_id?: number;

  @IsOptional()
  @IsDateString()
  reservation_date?: string;

  @IsOptional()
  @IsDateString()
  pickup_date?: string;

  @IsOptional()
  @IsDateString()
  return_date?: string;
}