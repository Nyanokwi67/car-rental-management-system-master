import { IsString, IsEmail, IsOptional, Length } from 'class-validator';

export class CreateCustomerDto {
  @IsString()
  @Length(1, 100)
  first_name: string;

  @IsString()
  @Length(1, 100)
  last_name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  @Length(1, 15)
  phone_number?: string;

  @IsOptional()
  @IsString()
  @Length(1, 255)
  address?: string;
}