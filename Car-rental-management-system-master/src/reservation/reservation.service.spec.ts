import { 
  Injectable, 
  NotFoundException, 
  ConflictException,
  BadRequestException 
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation } from './entities/reservation.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { Car } from '../car/entities/car.entity';
import { Customer } from '../customer/entities/customer.entity';

@Injectable()
export class ReservationService {
  constructor(
    @InjectRepository(Reservation)
    private reservationRepository: Repository<Reservation>,
    
    @InjectRepository(Car)
    private carRepository: Repository<Car>,
    
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
  ) {}

  async create(createReservationDto: CreateReservationDto): Promise<Reservation> {
    // Check if car exists
    const car = await this.carRepository.findOne({
      where: { car_id: createReservationDto.car_id }
    });
    if (!car) {
      throw new NotFoundException(`Car with ID ${createReservationDto.car_id} not found`);
    }

    // Check if customer exists
    const customer = await this.customerRepository.findOne({
      where: { customer_id: createReservationDto.customer_id }
    });
    if (!customer) {
      throw new NotFoundException(`Customer with ID ${createReservationDto.customer_id} not found`);
    }

    // Check for date conflicts
    const existingReservation = await this.reservationRepository
      .createQueryBuilder('reservation')
      .where('reservation.car_id = :carId', { carId: createReservationDto.car_id })
      .andWhere(
        '(reservation.pickup_date BETWEEN :pickup AND :return OR reservation.return_date BETWEEN :pickup AND :return)',
        { 
          pickup: createReservationDto.pickup_date, 
          return: createReservationDto.return_date 
        }
      )
      .getOne();

    if (existingReservation) {
      throw new ConflictException('Car is already reserved for the selected dates');
    }

    // Validate dates
    const pickupDate = new Date(createReservationDto.pickup_date);
    const returnDate = new Date(createReservationDto.return_date);
    
    if (returnDate <= pickupDate) {
      throw new BadRequestException('Return date must be after pickup date');
    }

    const reservation = this.reservationRepository.create({
      ...createReservationDto,
      car,
      customer,
    });

    return await this.reservationRepository.save(reservation);
  }

  async findAll(): Promise<Reservation[]> {
    return await this.reservationRepository.find({
      relations: ['car', 'customer'],
      order: { reservation_date: 'DESC' }
    });
  }

  async findOne(id: number): Promise<Reservation> {
    const reservation = await this.reservationRepository.findOne({
      where: { reservation_id: id },
      relations: ['car', 'customer']
    });

    if (!reservation) {
      throw new NotFoundException(`Reservation with ID ${id} not found`);
    }

    return reservation;
  }

  async update(id: number, updateReservationDto: UpdateReservationDto): Promise<Reservation> {
    const reservation = await this.findOne(id);

    // Check if car exists if provided
    if (updateReservationDto.car_id) {
      const car = await this.carRepository.findOne({
        where: { car_id: updateReservationDto.car_id }
      });
      if (!car) {
        throw new NotFoundException(`Car with ID ${updateReservationDto.car_id} not found`);
      }
      reservation.car = car;
    }

    // Check if customer exists if provided
    if (updateReservationDto.customer_id) {
      const customer = await this.customerRepository.findOne({
        where: { customer_id: updateReservationDto.customer_id }
      });
      if (!customer) {
        throw new NotFoundException(`Customer with ID ${updateReservationDto.customer_id} not found`);
      }
      reservation.customer = customer;
    }

    // Update other fields
    Object.assign(reservation, updateReservationDto);

    return await this.reservationRepository.save(reservation);
  }

  async remove(id: number): Promise<void> {
    const reservation = await this.findOne(id);
    await this.reservationRepository.remove(reservation);
  }

  // Additional useful methods
  async findByCarId(carId: number): Promise<Reservation[]> {
    return await this.reservationRepository.find({
      where: { car: { car_id: carId } },
      relations: ['car', 'customer'],
      order: { pickup_date: 'DESC' }
    });
  }

  async findByCustomerId(customerId: number): Promise<Reservation[]> {
    return await this.reservationRepository.find({
      where: { customer: { customer_id: customerId } },
      relations: ['car', 'customer'],
      order: { reservation_date: 'DESC' }
    });
  }
}