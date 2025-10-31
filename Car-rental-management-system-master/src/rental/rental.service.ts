// src/rental/rental.service.ts
import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rental } from './entities/rental.entity';
import { CreateRentalDto } from './dto/create-rental.dto';
import { UpdateRentalDto } from './dto/update-rental.dto';
import { Car } from '../car/entities/car.entity';
import { Customer } from '../customer/entities/customer.entity';

@Injectable()
export class RentalService {
  constructor(
    @InjectRepository(Rental)
    private readonly rentalRepository: Repository<Rental>,

    @InjectRepository(Car)
    private readonly carRepository: Repository<Car>,

    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  // ✅ Create a rental
  async create(createRentalDto: CreateRentalDto): Promise<Rental> {
    try {
      const car = await this.carRepository.findOne({
        where: { car_id: createRentalDto.car_id },
      });
      if (!car) throw new NotFoundException('Car not found');

      const customer = await this.customerRepository.findOne({
        where: { customer_id: createRentalDto.customer_id },
      });
      if (!customer) throw new NotFoundException('Customer not found');

      // Ensure car is available
      if (!car.availability) {
        throw new ConflictException('Car is not available for rental');
      }

      const rental = this.rentalRepository.create({
        ...createRentalDto,
        car,
        customer,
      });

      const savedRental = await this.rentalRepository.save(rental);

      // Update car availability
      car.availability = false;
      await this.carRepository.save(car);

      return savedRental;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      )
        throw error;
      throw new InternalServerErrorException('Failed to create rental');
    }
  }

  // ✅ Find all rentals
  async findAll(): Promise<Rental[]> {
    try {
      return await this.rentalRepository.find({
        relations: ['car', 'customer', 'payment'],
        order: { rental_id: 'ASC' },
      });
    } catch {
      throw new InternalServerErrorException('Failed to fetch rentals');
    }
  }

  // ✅ Find one rental by ID
  async findOne(id: number): Promise<Rental> {
    try {
      const rental = await this.rentalRepository.findOne({
        where: { rental_id: id },
        relations: ['car', 'customer', 'payment'],
      });

      if (!rental) throw new NotFoundException(`Rental with ID ${id} not found`);
      return rental;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch rental');
    }
  }

  // ✅ Update rental
  async update(id: number, updateRentalDto: UpdateRentalDto): Promise<Rental> {
    try {
      const rental = await this.findOne(id);

      if (updateRentalDto.car_id) {
        const car = await this.carRepository.findOne({
          where: { car_id: updateRentalDto.car_id },
        });
        if (!car) throw new NotFoundException('Car not found');
        rental.car = car;
      }

      if (updateRentalDto.customer_id) {
        const customer = await this.customerRepository.findOne({
          where: { customer_id: updateRentalDto.customer_id },
        });
        if (!customer) throw new NotFoundException('Customer not found');
        rental.customer = customer;
      }

      Object.assign(rental, updateRentalDto);
      return await this.rentalRepository.save(rental);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to update rental');
    }
  }

  // ✅ Remove rental and set car available again
  async remove(id: number): Promise<void> {
    try {
      const rental = await this.findOne(id);
      if (!rental) throw new NotFoundException(`Rental ID ${id} not found`);

      // Free up car for future rentals
      const car = rental.car;
      if (car) {
        car.availability = true;
        await this.carRepository.save(car);
      }

      await this.rentalRepository.remove(rental);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to delete rental');
    }
  }
}
