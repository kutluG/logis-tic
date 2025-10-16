import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { Shipment } from './shipment.entity';
import type { Bid } from './bid.entity';
import type { Vehicle } from './vehicle.entity';
import type { Driver } from './driver.entity';
import type { Contract } from './contract.entity';

export enum MatchStatus {
  CONFIRMED = 'confirmed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('matches')
export class Match extends BaseEntity {
  @Column({ type: 'uuid' })
  shipment_id!: string;

  @Column({ type: 'uuid' })
  bid_id!: string;

  @Column({ type: 'uuid', nullable: true })
  vehicle_id!: string | null;

  @Column({ type: 'uuid', nullable: true })
  driver_id!: string | null;

  @Column({ type: 'enum', enum: MatchStatus, default: MatchStatus.CONFIRMED })
  status!: MatchStatus;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  agreed_price!: number;

  @Column({ type: 'timestamptz', nullable: true })
  pickup_confirmed_at!: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  delivery_confirmed_at!: Date | null;

  // Relations
  @OneToOne('Shipment', 'match')
  @JoinColumn({ name: 'shipment_id' })
  shipment!: Shipment;

  @ManyToOne('Bid')
  @JoinColumn({ name: 'bid_id' })
  bid!: Bid;

  @ManyToOne('Vehicle', 'matches')
  @JoinColumn({ name: 'vehicle_id' })
  vehicle!: Vehicle;

  @ManyToOne('Driver', 'matches')
  @JoinColumn({ name: 'driver_id' })
  driver!: Driver;

  @OneToOne('Contract', 'match')
  contract!: Contract;
}
