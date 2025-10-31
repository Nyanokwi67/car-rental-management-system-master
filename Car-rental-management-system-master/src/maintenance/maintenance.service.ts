// src/maintenance/maintenance.service.ts
import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Maintenance } from './entities/maintenance.entity';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto';
import { UpdateMaintenanceDto } from './dto/update-maintenance.dto';
import { Car } from '../car/entities/car.entity';

@Injectable()
export class MaintenanceService {
  constructor(
    @InjectRepository(Maintenance)
    private readonly maintenanceRepository: Repository<Maintenance>,

    @InjectRepository(Car)
    private readonly carRepository: Repository<Car>,
  ) {}

  // ✅ CREATE maintenance record
  async create(createMaintenanceDto: CreateMaintenanceDto): Promise<Maintenance> {
    try {
      const car = await this.carRepository.findOne({
        where: { car_id: createMaintenanceDto.car_id },
      });

      if (!car) {
        throw new NotFoundException(
          `Car with ID ${createMaintenanceDto.car_id} not found`,
        );
      }

      const maintenance = this.maintenanceRepository.create({
        ...createMaintenanceDto,
        car,
      });

      return await this.maintenanceRepository.save(maintenance);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to create maintenance record');
    }
  }

  // ✅ GET all maintenance records
  async findAll(): Promise<Maintenance[]> {
    try {
      return await this.maintenanceRepository.find({
        relations: ['car'],
        order: { maintenance_id: 'ASC' },
      });
    } catch {
      throw new InternalServerErrorException('Failed to fetch maintenance records');
    }
  }

  // ✅ GET one maintenance record by ID
  async findOne(id: number): Promise<Maintenance> {
    try {
      const maintenance = await this.maintenanceRepository.findOne({
        where: { maintenance_id: id },
        relations: ['car'],
      });

      if (!maintenance) {
        throw new NotFoundException(`Maintenance record with ID ${id} not found`);
      }

      return maintenance;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch maintenance record');
    }
  }

  // ✅ UPDATE maintenance record
  async update(
    id: number,
    updateMaintenanceDto: UpdateMaintenanceDto,
  ): Promise<Maintenance> {
    try {
      const maintenance = await this.findOne(id);

      if (updateMaintenanceDto.car_id) {
        const car = await this.carRepository.findOne({
          where: { car_id: updateMaintenanceDto.car_id },
        });
        if (!car) throw new NotFoundException('Car not found');
        maintenance.car = car;
      }

      Object.assign(maintenance, updateMaintenanceDto);
      return await this.maintenanceRepository.save(maintenance);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to update maintenance record');
    }
  }

  // ✅ DELETE maintenance record
  async remove(id: number): Promise<void> {
    try {
      const maintenance = await this.findOne(id);
      await this.maintenanceRepository.remove(maintenance);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to delete maintenance record');
    }
  }

  // ✅ Get all maintenance records by Car ID
  async findByCarId(carId: number): Promise<Maintenance[]> {
    try {
      return await this.maintenanceRepository.find({
        where: { car: { car_id: carId } },
        relations: ['car'],
      });
    } catch {
      throw new InternalServerErrorException('Failed to fetch maintenance by car');
    }
  }
}
