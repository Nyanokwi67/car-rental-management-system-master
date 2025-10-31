// src/insurance/dto/create-insurance.dto.ts
import { IsString, IsDateString, IsNumber } from 'class-validator';

export class CreateInsuranceDto {
  @IsNumber()
  car_id: number; // 👈 add this field

  @IsString()
  insurance_provider: string;

  @IsString()
  policy_number: string;

  @IsDateString()
  start_date: Date;

  @IsDateString()
  end_date: Date;
}
