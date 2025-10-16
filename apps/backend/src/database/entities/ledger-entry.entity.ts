import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { Payment } from './payment.entity';

export enum LedgerEntryType {
  DEBIT = 'debit',
  CREDIT = 'credit',
}

export enum LedgerAccountType {
  REVENUE = 'revenue',
  EXPENSE = 'expense',
  ASSET = 'asset',
  LIABILITY = 'liability',
  EQUITY = 'equity',
}

@Entity('ledger_entries')
export class LedgerEntry extends BaseEntity {
  @Column({ type: 'uuid', nullable: true })
  payment_id!: string | null;

  @Column({ type: 'enum', enum: LedgerEntryType })
  entry_type!: LedgerEntryType;

  @Column({ type: 'enum', enum: LedgerAccountType })
  account_type!: LedgerAccountType;

  @Column({ type: 'varchar', length: 100 })
  account_code!: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount!: number;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  reference_number!: string | null;

  @Column({ type: 'timestamptz' })
  transaction_date!: Date;

  // Relations
  @ManyToOne('Payment', 'ledger_entries')
  @JoinColumn({ name: 'payment_id' })
  payment!: Payment;
}
