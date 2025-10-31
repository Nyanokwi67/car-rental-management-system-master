// src/car/dto/create-car.dto.ts
import { IsString, IsNumber, IsBoolean, IsOptional, IsDecimal } from 'class-validator';

export class CreateCarDto {
  @IsString()
  car_model: string;

  @IsString()
  manufacturer: string;

  @IsNumber()
  year: number;

  @IsString()
  color: string;

  @IsNumber()
  rental_rate: number;

  @IsOptional()
  @IsBoolean()
  availability?: boolean;
}
