import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { Contract } from './contract.entity';
import type { LedgerEntry } from './ledger-entry.entity';

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  ACH = 'ach',
  WIRE = 'wire',
  CHECK = 'check',
  CASH = 'cash',
}

@Entity('payments')
export class Payment extends BaseEntity {
  @Column({ type: 'uuid' })
  contract_id!: string;

  @Column({ type: 'varchar', length: 100 })
  payment_number!: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount!: number;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDING })
  status!: PaymentStatus;

  @Column({ type: 'enum', enum: PaymentMethod })
  payment_method!: PaymentMethod;

  @Column({ type: 'varchar', length: 255, nullable: true })
  transaction_id!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  processed_at!: Date | null;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  // Relations
  @ManyToOne('Contract', 'payments')
  @JoinColumn({ name: 'contract_id' })
  contract!: Contract;

  @OneToMany('LedgerEntry', 'payment')
  ledger_entries!: LedgerEntry[];
}
