import { Injectable, NotFoundException, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  async create(createCustomerDto: CreateCustomerDto): Promise<Customer> {
    try {
      // Check if email already exists
      const existingCustomer = await this.customerRepository.findOne({
        where: { email: createCustomerDto.email },
      });

      if (existingCustomer) {
        throw new ConflictException('Email already exists');
      }

      const customer = this.customerRepository.create(createCustomerDto);
      return await this.customerRepository.save(customer);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create customer');
    }
  }

  async findAll(): Promise<Customer[]> {
    try {
      return await this.customerRepository.find({
        order: {
          customer_id: 'ASC',
        },
        relations: ['rentals', 'reservations'], // Include relations if needed
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch customers');
    }
  }

  async findOne(id: number): Promise<Customer> {
    try {
      const customer = await this.customerRepository.findOne({
        where: { customer_id: id },
        relations: ['rentals', 'reservations'], // Include relations if needed
      });

      if (!customer) {
        throw new NotFoundException(`Customer with ID ${id} not found`);
      }

      return customer;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch customer');
    }
  }

  async findByEmail(email: string): Promise<Customer | null> {
    try {
      return await this.customerRepository.findOne({
        where: { email },
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch customer by email');
    }
  }

  async update(id: number, updateCustomerDto: UpdateCustomerDto): Promise<Customer> {
    try {
      const customer = await this.findOne(id);

      // Check if email is being updated and if it already exists
      if (updateCustomerDto.email && updateCustomerDto.email !== customer.email) {
        const existingCustomer = await this.findByEmail(updateCustomerDto.email);
        if (existingCustomer) {
          throw new ConflictException('Email already exists');
        }
      }

      // Update customer fields
      Object.assign(customer, updateCustomerDto);
      
      return await this.customerRepository.save(customer);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update customer');
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const customer = await this.findOne(id);
      await this.customerRepository.remove(customer);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete customer');
    }
  }

  async exists(id: number): Promise<boolean> {
    try {
      const count = await this.customerRepository.count({
        where: { customer_id: id },
      });
      return count > 0;
    } catch (error) {
      throw new InternalServerErrorException('Failed to check customer existence');
    }
  }

  // Additional useful methods
  async searchCustomers(searchTerm: string): Promise<Customer[]> {
    try {
      return await this.customerRepository
        .createQueryBuilder('customer')
        .where('customer.first_name ILIKE :searchTerm', { searchTerm: `%${searchTerm}%` })
        .orWhere('customer.last_name ILIKE :searchTerm', { searchTerm: `%${searchTerm}%` })
        .orWhere('customer.email ILIKE :searchTerm', { searchTerm: `%${searchTerm}%` })
        .getMany();
    } catch (error) {
      throw new InternalServerErrorException('Failed to search customers');
    }
  }

  async getCustomersWithActiveRentals(): Promise<Customer[]> {
    try {
      return await this.customerRepository
        .createQueryBuilder('customer')
        .leftJoinAndSelect('customer.rentals', 'rental')
        .where('rental.return_date IS NULL') // Assuming return_date null means active rental
        .getMany();
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch customers with active rentals');
    }
  }
}