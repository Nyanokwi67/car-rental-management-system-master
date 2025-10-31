import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Car } from './entities/car.entity';
import { CreateCarDto } from './dto/create-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';

@Injectable()
export class CarService {
  constructor(
    @InjectRepository(Car)
    private readonly carRepository: Repository<Car>,
  ) {}

  //  CREATE
  async create(createCarDto: CreateCarDto): Promise<Car> {
    try {
      const existingCar = await this.carRepository.findOne({
        where: {
          car_model: createCarDto.car_model,
          manufacturer: createCarDto.manufacturer,
          year: createCarDto.year,
        },
      });

      if (existingCar) {
        throw new ConflictException('Car already exists in the system');
      }

      const car = this.carRepository.create(createCarDto);
      return await this.carRepository.save(car);
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      throw new InternalServerErrorException('Failed to create car');
    }
  }

  //  FIND ALL
  async findAll(): Promise<Car[]> {
    try {
      return await this.carRepository.find({
        order: { car_id: 'ASC' },
        relations: ['rentals', 'reservations', 'insurances', 'maintenances'],
      });
    } catch {
      throw new InternalServerErrorException('Failed to fetch cars');
    }
  }

  //  FIND ONE
  async findOne(id: number): Promise<Car> {
    try {
      const car = await this.carRepository.findOne({
        where: { car_id: id },
        relations: ['rentals', 'reservations', 'insurances', 'maintenances'],
      });

      if (!car) {
        throw new NotFoundException(`Car with ID ${id} not found`);
      }

      return car;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch car');
    }
  }

  //  UPDATE
  async update(id: number, updateCarDto: UpdateCarDto): Promise<Car> {
    try {
      const car = await this.findOne(id);

      Object.assign(car, updateCarDto);
      return await this.carRepository.save(car);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to update car');
    }
  }

  //  DELETE
  async remove(id: number): Promise<void> {
    try {
      const car = await this.findOne(id);
      await this.carRepository.remove(car);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to delete car');
    }
  }

  //  Additional Useful Query Examples
  async findAvailableCars(): Promise<Car[]> {
    try {
      return await this.carRepository.find({
        where: { availability: true },
        order: { car_id: 'ASC' },
      });
    } catch {
      throw new InternalServerErrorException('Failed to fetch available cars');
    }
  }

  async searchCars(term: string): Promise<Car[]> {
    try {
      return await this.carRepository
        .createQueryBuilder('car')
        .where('car.car_model ILIKE :term', { term: `%${term}%` })
        .orWhere('car.manufacturer ILIKE :term', { term: `%${term}%` })
        .orWhere('car.color ILIKE :term', { term: `%${term}%` })
        .getMany();
    } catch {
      throw new InternalServerErrorException('Failed to search cars');
    }
  }
}
