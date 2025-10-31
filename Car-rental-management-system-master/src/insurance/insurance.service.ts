// src/insurance/insurance.service.ts
import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Insurance } from './entities/insurance.entity';
import { CreateInsuranceDto } from './dto/create-insurance.dto';
import { UpdateInsuranceDto } from './dto/update-insurance.dto';
import { Car } from '../car/entities/car.entity';

@Injectable()
export class InsuranceService {
  constructor(
    @InjectRepository(Insurance)
    private readonly insuranceRepository: Repository<Insurance>,
    @InjectRepository(Car)
    private readonly carRepository: Repository<Car>,
  ) {}

  // ✅ CREATE insurance record
  async create(createInsuranceDto: CreateInsuranceDto): Promise<Insurance> {
    try {
      const car = await this.carRepository.findOne({
        where: { car_id: createInsuranceDto.car_id },
      });

      if (!car) {
        throw new NotFoundException(
          `Car with ID ${createInsuranceDto.car_id} not found`,
        );
      }

      const existingPolicy = await this.insuranceRepository.findOne({
        where: { policy_number: createInsuranceDto.policy_number },
      });

      if (existingPolicy) {
        throw new ConflictException('Policy number already exists');
      }

      const insurance = this.insuranceRepository.create({
        ...createInsuranceDto,
        car,
      });

      return await this.insuranceRepository.save(insurance);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException)
        throw error;

      throw new InternalServerErrorException('Failed to create insurance');
    }
  }

  // ✅ FIND ALL insurance records
  async findAll(): Promise<Insurance[]> {
    try {
      return await this.insuranceRepository.find({
        relations: ['car'],
        order: { insurance_id: 'ASC' },
      });
    } catch {
      throw new InternalServerErrorException('Failed to fetch insurances');
    }
  }

  // ✅ FIND ONE by ID
  async findOne(id: number): Promise<Insurance> {
    try {
      const insurance = await this.insuranceRepository.findOne({
        where: { insurance_id: id },
        relations: ['car'],
      });

      if (!insurance) {
        throw new NotFoundException(`Insurance with ID ${id} not found`);
      }

      return insurance;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch insurance');
    }
  }

  // ✅ UPDATE insurance
  async update(
    id: number,
    updateInsuranceDto: UpdateInsuranceDto,
  ): Promise<Insurance> {
    try {
      const insurance = await this.findOne(id);

      if (updateInsuranceDto.car_id) {
        const car = await this.carRepository.findOne({
          where: { car_id: updateInsuranceDto.car_id },
        });
        if (!car) throw new NotFoundException('Car not found');
        insurance.car = car;
      }

      Object.assign(insurance, updateInsuranceDto);

      return await this.insuranceRepository.save(insurance);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to update insurance');
    }
  }

  // ✅ DELETE insurance
  async remove(id: number): Promise<void> {
    try {
      const insurance = await this.findOne(id);
      await this.insuranceRepository.remove(insurance);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to delete insurance');
    }
  }

  // ✅ OPTIONAL: Find insurance by car
  async findByCarId(carId: number): Promise<Insurance[]> {
    try {
      return await this.insuranceRepository.find({
        where: { car: { car_id: carId } },
        relations: ['car'],
      });
    } catch {
      throw new InternalServerErrorException('Failed to fetch insurance by car');
    }
  }
}
