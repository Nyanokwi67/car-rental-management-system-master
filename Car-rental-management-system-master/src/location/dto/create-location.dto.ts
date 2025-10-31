import { IsString, IsNotEmpty, IsOptional, Length, Matches } from 'class-validator';

export class CreateLocationDto {
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  location_name: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 255)
  address: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 20)
  @Matches(/^[\+]?[1-9][\d]{0,15}$/, { 
    message: 'Contact number must be a valid phone number' 
  })
  contact_number: string;
}