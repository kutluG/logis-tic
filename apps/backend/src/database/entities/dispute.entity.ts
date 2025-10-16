import { Column, Entity } from 'typeorm';
import { BaseEntity } from './base.entity';

export enum DisputeStatus {
  OPEN = 'open',
  INVESTIGATING = 'investigating',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
}

export enum DisputeType {
  PAYMENT = 'payment',
  DELIVERY = 'delivery',
  DAMAGE = 'damage',
  SERVICE = 'service',
  OTHER = 'other',
}

@Entity('disputes')
export class Dispute extends BaseEntity {
  @Column({ type: 'uuid' })
  shipment_id!: string;

  @Column({ type: 'uuid' })
  reported_by!: string;

  @Column({ type: 'enum', enum: DisputeType })
  dispute_type!: DisputeType;

  @Column({ type: 'enum', enum: DisputeStatus, default: DisputeStatus.OPEN })
  status!: DisputeStatus;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'text', nullable: true })
  resolution!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  resolved_at!: Date | null;

  @Column({ type: 'uuid', nullable: true })
  resolved_by!: string | null;
}
