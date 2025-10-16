import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { Shipment } from './shipment.entity';

export enum TrackingEventType {
  SHIPMENT_CREATED = 'shipment_created',
  BID_PLACED = 'bid_placed',
  BID_ACCEPTED = 'bid_accepted',
  PICKUP_SCHEDULED = 'pickup_scheduled',
  IN_TRANSIT = 'in_transit',
  LOCATION_UPDATE = 'location_update',
  DELIVERED = 'delivered',
  EXCEPTION = 'exception',
}

@Entity('tracking_events')
export class TrackingEvent extends BaseEntity {
  @Column({ type: 'uuid' })
  shipment_id!: string;

  @Column({ type: 'enum', enum: TrackingEventType })
  event_type!: TrackingEventType;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude!: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude!: number | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  location_name!: string | null;

  @Column({ type: 'timestamptz' })
  event_timestamp!: Date;

  @Column({ type: 'jsonb', nullable: true })
  metadata!: Record<string, unknown> | null;

  // Relations
  @ManyToOne('Shipment', 'tracking_events')
  @JoinColumn({ name: 'shipment_id' })
  shipment!: Shipment;
}
