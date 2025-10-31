import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToOne, JoinColumn } from 'typeorm';
import { Car } from '../../car/entities/car.entity'; 
import { Customer } from '../../customer/entities/customer.entity'; 
import { Payment } from '../../payment/entities/payment.entity'; 

@Entity('rental')
export class Rental {
  @PrimaryGeneratedColumn()
  rental_id: number;

  @Column('date')
  rental_start_date: Date;

  @Column('date')
  rental_end_date: Date;

  @Column('decimal', { precision: 10, scale: 2 })
  total_amount: number;

  @Column({ nullable: true }) // Add explicit column
  car_id: number;

  @Column({ nullable: true }) // Add explicit column
  customer_id: number;

  @ManyToOne(() => Car, (car) => car.rentals)
  @JoinColumn({ name: 'car_id' })
  car: Car;

  @ManyToOne(() => Customer, (customer) => customer.rentals)
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @OneToOne(() => Payment, (payment) => payment.rental)
  payment: Payment;
}