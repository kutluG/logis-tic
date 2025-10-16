import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { Shipment } from './shipment.entity';

export enum DocumentType {
  BOL = 'bol', // Bill of Lading
  POD = 'pod', // Proof of Delivery
  INVOICE = 'invoice',
  RECEIPT = 'receipt',
  INSURANCE = 'insurance',
  PERMIT = 'permit',
  OTHER = 'other',
}

@Entity('documents')
export class Document extends BaseEntity {
  @Column({ type: 'uuid' })
  shipment_id!: string;

  @Column({ type: 'enum', enum: DocumentType })
  document_type!: DocumentType;

  @Column({ type: 'varchar', length: 255 })
  file_name!: string;

  @Column({ type: 'varchar', length: 500 })
  file_url!: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  mime_type!: string | null;

  @Column({ type: 'integer', nullable: true })
  file_size!: number | null;

  @Column({ type: 'uuid', nullable: true })
  uploaded_by!: string | null;

  // Relations
  @ManyToOne('Shipment', 'documents')
  @JoinColumn({ name: 'shipment_id' })
  shipment!: Shipment;
}
