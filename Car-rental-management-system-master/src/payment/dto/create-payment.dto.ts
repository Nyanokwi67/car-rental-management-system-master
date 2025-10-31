import { IsNumber, IsString, IsDateString } from 'class-validator';

export class CreatePaymentDto {
  @IsNumber()
  rental_id: number; // Link payment to a rental

  @IsDateString()
  payment_date: Date;

  @IsNumber()
  amount: number;

  @IsString()
  payment_method: string; // e.g., 'Cash', 'Credit Card', 'Mpesa'
}
