import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { Company } from './company.entity';
import type { Match } from './match.entity';

export enum DriverStatus {
  AVAILABLE = 'available',
  ON_DUTY = 'on_duty',
  OFF_DUTY = 'off_duty',
  INACTIVE = 'inactive',
}

@Entity('drivers')
export class Driver extends BaseEntity {
  @Column({ type: 'uuid' })
  company_id!: string;

  @Column({ type: 'varchar', length: 100 })
  first_name!: string;

  @Column({ type: 'varchar', length: 100 })
  last_name!: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  license_number!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  license_state!: string | null;

  @Column({ type: 'date', nullable: true })
  license_expiry!: Date | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email!: string | null;

  @Column({ type: 'enum', enum: DriverStatus, default: DriverStatus.AVAILABLE })
  status!: DriverStatus;

  // Relations
  @ManyToOne('Company', 'drivers')
  @JoinColumn({ name: 'company_id' })
  company!: Company;

  @OneToMany('Match', 'driver')
  matches!: Match[];
}
