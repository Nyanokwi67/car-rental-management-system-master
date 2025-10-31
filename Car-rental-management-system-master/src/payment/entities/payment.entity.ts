import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { Rental } from '../../rental/entities/rental.entity';



@Entity('payment')
export class Payment {
  @PrimaryGeneratedColumn()
  payment_id: number;

  @Column('date')
  payment_date: Date;

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @Column({ length: 50 })
  payment_method: string;

  @OneToOne(() => Rental, (rental) => rental.payment)
  @JoinColumn({ name: 'rental_id' })
  rental: Rental;
}

