import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { User } from './user.entity';
import type { Bid } from './bid.entity';
import type { Match } from './match.entity';
import type { Document } from './document.entity';
import type { TrackingEvent } from './tracking-event.entity';

export enum ShipmentStatus {
  DRAFT = 'draft',
  POSTED = 'posted',
  BIDDING = 'bidding',
  MATCHED = 'matched',
  IN_TRANSIT = 'in_transit',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

@Entity('shipments')
export class Shipment extends BaseEntity {
  @Column({ type: 'uuid' })
  shipper_id!: string;

  @Column({ type: 'varchar', length: 100 })
  shipment_number!: string;

  @Column({ type: 'enum', enum: ShipmentStatus, default: ShipmentStatus.DRAFT })
  status!: ShipmentStatus;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'text' })
  origin_address!: string;

  @Column({ type: 'varchar', length: 100 })
  origin_city!: string;

  @Column({ type: 'varchar', length: 50 })
  origin_state!: string;

  @Column({ type: 'varchar', length: 20 })
  origin_postal_code!: string;

  @Column({ type: 'text' })
  destination_address!: string;

  @Column({ type: 'varchar', length: 100 })
  destination_city!: string;

  @Column({ type: 'varchar', length: 50 })
  destination_state!: string;

  @Column({ type: 'varchar', length: 20 })
  destination_postal_code!: string;

  @Column({ type: 'timestamptz' })
  pickup_date!: Date;

  @Column({ type: 'timestamptz' })
  delivery_date!: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  weight!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  volume!: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  distance_miles!: number | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  estimated_cost!: number | null;

  // Relations
  @ManyToOne('User', 'shipments_created')
  @JoinColumn({ name: 'shipper_id' })
  shipper!: User;

  @OneToMany('Bid', 'shipment')
  bids!: Bid[];

  @OneToOne('Match', 'shipment')
  match!: Match;

  @OneToMany('Document', 'shipment')
  documents!: Document[];

  @OneToMany('TrackingEvent', 'shipment')
  tracking_events!: TrackingEvent[];
}
