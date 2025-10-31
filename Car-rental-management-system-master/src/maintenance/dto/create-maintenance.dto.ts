import { IsNumber, IsDateString, IsString } from 'class-validator';

export class CreateMaintenanceDto {
  @IsNumber()
  car_id: number; // Link maintenance to a car

  @IsDateString()
  maintenance_date: Date;

  @IsString()
  description: string;

  @IsNumber()
  cost: number;
}
