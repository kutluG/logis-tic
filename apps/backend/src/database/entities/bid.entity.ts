import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { Shipment } from './shipment.entity';
import type { User } from './user.entity';

export enum BidStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  WITHDRAWN = 'withdrawn',
  EXPIRED = 'expired',
}

@Entity('bids')
export class Bid extends BaseEntity {
  @Column({ type: 'uuid' })
  shipment_id!: string;

  @Column({ type: 'uuid' })
  carrier_id!: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  bid_amount!: number;

  @Column({ type: 'enum', enum: BidStatus, default: BidStatus.PENDING })
  status!: BidStatus;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  expires_at!: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  accepted_at!: Date | null;

  // Relations
  @ManyToOne('Shipment', 'bids')
  @JoinColumn({ name: 'shipment_id' })
  shipment!: Shipment;

  @ManyToOne('User', 'bids_placed')
  @JoinColumn({ name: 'carrier_id' })
  carrier!: User;
}
