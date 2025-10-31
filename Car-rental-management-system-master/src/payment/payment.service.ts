// src/payment/payment.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from './entities/payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { Rental } from '../rental/entities/rental.entity';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,

    @InjectRepository(Rental)
    private readonly rentalRepository: Repository<Rental>,
  ) {}

  // ✅ 1️⃣ Create a payment record
  async create(createPaymentDto: CreatePaymentDto): Promise<Payment> {
    try {
      // Ensure the rental exists
      const rental = await this.rentalRepository.findOne({
        where: { rental_id: createPaymentDto.rental_id },
      });

      if (!rental) {
        throw new NotFoundException(
          `Rental with ID ${createPaymentDto.rental_id} not found`,
        );
      }

      // Check if this rental already has a payment
      const existingPayment = await this.paymentRepository.findOne({
        where: { rental: { rental_id: createPaymentDto.rental_id } },
      });

      if (existingPayment) {
        throw new ConflictException(
          `Payment already exists for rental ID ${createPaymentDto.rental_id}`,
        );
      }

      const payment = this.paymentRepository.create({
        ...createPaymentDto,
        rental,
      });

      return await this.paymentRepository.save(payment);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      )
        throw error;
      throw new InternalServerErrorException('Failed to create payment');
    }
  }

  // ✅ 2️⃣ Get all payments
  async findAll(): Promise<Payment[]> {
    try {
      return await this.paymentRepository.find({
        relations: ['rental'],
        order: { payment_id: 'ASC' },
      });
    } catch {
      throw new InternalServerErrorException('Failed to fetch payments');
    }
  }

  // ✅ 3️⃣ Get a single payment by ID
  async findOne(id: number): Promise<Payment> {
    try {
      const payment = await this.paymentRepository.findOne({
        where: { payment_id: id },
        relations: ['rental'],
      });

      if (!payment) {
        throw new NotFoundException(`Payment with ID ${id} not found`);
      }

      return payment;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch payment');
    }
  }

  // ✅ 4️⃣ Update payment
  async update(id: number, updatePaymentDto: UpdatePaymentDto): Promise<Payment> {
    try {
      const payment = await this.findOne(id);

      if (updatePaymentDto.rental_id) {
        const rental = await this.rentalRepository.findOne({
          where: { rental_id: updatePaymentDto.rental_id },
        });
        if (!rental) throw new NotFoundException('Rental not found');
        payment.rental = rental;
      }

      Object.assign(payment, updatePaymentDto);
      return await this.paymentRepository.save(payment);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to update payment');
    }
  }

  // ✅ 5️⃣ Delete payment
  async remove(id: number): Promise<void> {
    try {
      const payment = await this.findOne(id);
      await this.paymentRepository.remove(payment);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to delete payment');
    }
  }

  // ✅ 6️⃣ (Optional) Find payment by rental ID
  async findByRentalId(rentalId: number): Promise<Payment> {
    try {
      const payment = await this.paymentRepository.findOne({
        where: { rental: { rental_id: rentalId } },
        relations: ['rental'],
      });

      if (!payment) {
        throw new NotFoundException(
          `No payment found for rental ID ${rentalId}`,
        );
      }

      return payment;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch payment by rental');
    }
  }
}
