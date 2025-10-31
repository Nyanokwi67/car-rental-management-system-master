import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Rental } from '../../rental/entities/rental.entity'; 
import { Insurance } from '../../insurance/entities/insurance.entity'; 
import { Reservation } from '../../reservation/entities/reservation.entity'; 
import { Maintenance } from '../../maintenance/entities/maintenance.entity'; 


@Entity('car')
export class Car {
  @PrimaryGeneratedColumn()
  car_id: number;

  @Column({ length: 100 })
  car_model: string;

  @Column({ length: 100 })
  manufacturer: string;

  @Column()
  year: number;

  @Column({ length: 50 })
  color: string;

  @Column('decimal', { precision: 10, scale: 2 })
  rental_rate: number;

  @Column({ default: true })
  availability: boolean;

  @OneToMany(() => Rental, (rental) => rental.car)
  rentals: Rental[];

  @OneToMany(() => Insurance, (insurance) => insurance.car)
  insurances: Insurance[];

  @OneToMany(() => Reservation, (reservation) => reservation.car)
  reservations: Reservation[];

  @OneToMany(() => Maintenance, (maintenance) => maintenance.car)
  maintenances: Maintenance[];
}
