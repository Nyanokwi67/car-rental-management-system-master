import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Car } from '../../car/entities/car.entity';


@Entity('maintenance')
export class Maintenance {
  @PrimaryGeneratedColumn()
  maintenance_id: number;

  @ManyToOne(() => Car, (car) => car.maintenances)
  @JoinColumn({ name: 'car_id' })
  car: Car;

  @Column('date')
  maintenance_date: Date;

  @Column({ length: 255 })
  description: string;

  @Column('decimal', { precision: 10, scale: 2 })
  cost: number;
}

