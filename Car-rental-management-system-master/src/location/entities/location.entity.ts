import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('location')
export class Location {
  @PrimaryGeneratedColumn()
  location_id: number;

  @Column({ length: 100 })
  location_name: string;

  @Column({ length: 255 })
  address: string;

  @Column({ length: 20 })
  contact_number: string;
}
