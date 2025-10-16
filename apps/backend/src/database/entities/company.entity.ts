import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { User } from './user.entity';
import type { Vehicle } from './vehicle.entity';
import type { Driver } from './driver.entity';

export enum CompanyType {
  SHIPPER = 'shipper',
  CARRIER = 'carrier',
  BROKER = 'broker',
}

@Entity('companies')
export class Company extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'enum', enum: CompanyType })
  company_type!: CompanyType;

  @Column({ type: 'varchar', length: 50, nullable: true })
  tax_id!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  mc_number!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  dot_number!: string | null;

  @Column({ type: 'text', nullable: true })
  address_line1!: string | null;

  @Column({ type: 'text', nullable: true })
  address_line2!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  state!: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  postal_code!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  country!: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email!: string | null;

  @Column({ type: 'boolean', default: false })
  verified!: boolean;

  // Relations
  @OneToMany('User', 'company')
  users!: User[];

  @OneToMany('Vehicle', 'company')
  vehicles!: Vehicle[];

  @OneToMany('Driver', 'company')
  drivers!: Driver[];
}
