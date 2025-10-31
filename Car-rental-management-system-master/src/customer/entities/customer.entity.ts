import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Rental } from '../../rental/entities/rental.entity'; 
import { Reservation } from '../../reservation/entities/reservation.entity'; 

@Entity('customer')
export class Customer {
  @PrimaryGeneratedColumn()
  customer_id: number;

  @Column({ length: 100 })
  first_name: string;

  @Column({ length: 100 })
  last_name: string;

  @Column({ unique: true })
  email: string;

  @Column({ length: 15, nullable: true }) // Make nullable
  phone_number: string;

  @Column({ length: 255, nullable: true }) // Make nullable
  address: string;

  @OneToMany(() => Rental, (rental) => rental.customer)
  rentals: Rental[];

  @OneToMany(() => Reservation, (reservation) => reservation.customer)
  reservations: Reservation[];
}