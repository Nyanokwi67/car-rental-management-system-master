import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Car } from '../../car/entities/car.entity'; 

@Entity('insurance')
export class Insurance {
  @PrimaryGeneratedColumn()
  insurance_id: number;

  @ManyToOne(() => Car, (car) => car.insurances)
  @JoinColumn({ name: 'car_id' })
  car: Car; // ✅ Only one @ManyToOne decorator

  @Column({ length: 100 })
  insurance_provider: string;

  @Column({ length: 100 })
  policy_number: string;

  @Column('date')
  start_date: Date;

  @Column('date')
  end_date: Date;

 
}