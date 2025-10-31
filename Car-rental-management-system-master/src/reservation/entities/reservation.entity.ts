import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Car } from '../../car/entities/car.entity'; 
import { Customer } from '../../customer/entities/customer.entity';

@Entity('reservation')
export class Reservation {
  @PrimaryGeneratedColumn()
  reservation_id: number;

  @Column({ nullable: true }) // Add explicit column
  car_id: number;

  @Column({ nullable: true }) // Add explicit column
  customer_id: number;

  @ManyToOne(() => Car, (car) => car.reservations)
  @JoinColumn({ name: 'car_id' })
  car: Car;

  @ManyToOne(() => Customer, (customer) => customer.reservations)
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @Column('date')
  reservation_date: Date;

  @Column('date')
  pickup_date: Date;

  @Column('date')
  return_date: Date;
}