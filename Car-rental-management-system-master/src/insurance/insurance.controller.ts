// src/insurance/insurance.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { InsuranceService } from './insurance.service';
import { CreateInsuranceDto } from './dto/create-insurance.dto';
import { UpdateInsuranceDto } from './dto/update-insurance.dto';

@Controller('insurance')
export class InsuranceController {
  constructor(private readonly insuranceService: InsuranceService) {}

  // ✅ 1️⃣ Create a new insurance record
  @Post()
  create(@Body() createInsuranceDto: CreateInsuranceDto) {
    return this.insuranceService.create(createInsuranceDto);
  }

  // ✅ 2️⃣ Get all insurance records
  @Get()
  findAll() {
    return this.insuranceService.findAll();
  }

  // ✅ 3️⃣ Get one insurance record by ID
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.insuranceService.findOne(+id);
  }

  // ✅ 4️⃣ Update an insurance record
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateInsuranceDto: UpdateInsuranceDto,
  ) {
    return this.insuranceService.update(+id, updateInsuranceDto);
  }

  // ✅ 5️⃣ Delete an insurance record
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.insuranceService.remove(+id);
  }

  // ✅ 6️⃣ (Optional) Get all insurance records linked to a specific car
  @Get('by-car/:carId')
  findByCar(@Param('carId') carId: string) {
    return this.insuranceService.findByCarId(+carId);
  }
}
