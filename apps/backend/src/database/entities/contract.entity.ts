import { Column, Entity, JoinColumn, OneToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { Match } from './match.entity';
import type { Payment } from './payment.entity';

export enum ContractStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  DISPUTED = 'disputed',
}

@Entity('contracts')
export class Contract extends BaseEntity {
  @Column({ type: 'uuid' })
  match_id!: string;

  @Column({ type: 'varchar', length: 100 })
  contract_number!: string;

  @Column({ type: 'enum', enum: ContractStatus, default: ContractStatus.ACTIVE })
  status!: ContractStatus;

  @Column({ type: 'text' })
  terms!: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  total_amount!: number;

  @Column({ type: 'timestamptz' })
  signed_at!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  completed_at!: Date | null;

  // Relations
  @OneToOne('Match', 'contract')
  @JoinColumn({ name: 'match_id' })
  match!: Match;

  @OneToMany('Payment', 'contract')
  payments!: Payment[];
}
