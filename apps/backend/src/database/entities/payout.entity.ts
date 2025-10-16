import { Column, Entity } from 'typeorm';
import { BaseEntity } from './base.entity';

export enum PayoutStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

@Entity('payouts')
export class Payout extends BaseEntity {
  @Column({ type: 'uuid' })
  carrier_id!: string;

  @Column({ type: 'varchar', length: 100 })
  payout_number!: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount!: number;

  @Column({ type: 'enum', enum: PayoutStatus, default: PayoutStatus.PENDING })
  status!: PayoutStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  transaction_id!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  processed_at!: Date | null;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;
}
