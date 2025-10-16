import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { Company } from './company.entity';
import type { Match } from './match.entity';

export enum VehicleType {
  DRY_VAN = 'dry_van',
  REEFER = 'reefer',
  FLATBED = 'flatbed',
  TANKER = 'tanker',
  STEP_DECK = 'step_deck',
  LOWBOY = 'lowboy',
  BOX_TRUCK = 'box_truck',
}

export enum VehicleStatus {
  AVAILABLE = 'available',
  IN_USE = 'in_use',
  MAINTENANCE = 'maintenance',
  RETIRED = 'retired',
}

@Entity('vehicles')
export class Vehicle extends BaseEntity {
  @Column({ type: 'uuid' })
  company_id!: string;

  @Column({ type: 'varchar', length: 50 })
  vehicle_number!: string;

  @Column({ type: 'enum', enum: VehicleType })
  vehicle_type!: VehicleType;

  @Column({ type: 'varchar', length: 50 })
  make!: string;

  @Column({ type: 'varchar', length: 50 })
  model!: string;

  @Column({ type: 'integer' })
  year!: number;

  @Column({ type: 'varchar', length: 20, nullable: true })
  license_plate!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  vin!: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  capacity_weight!: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  capacity_volume!: number | null;

  @Column({ type: 'enum', enum: VehicleStatus, default: VehicleStatus.AVAILABLE })
  status!: VehicleStatus;

  // Relations
  @ManyToOne('Company', 'vehicles')
  @JoinColumn({ name: 'company_id' })
  company!: Company;

  @OneToMany('Match', 'vehicle')
  matches!: Match[];
}
