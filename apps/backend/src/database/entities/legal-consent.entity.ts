import { Column, Entity, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

/**
 * Legal document types
 */
export enum LegalDocumentType {
  TERMS = 'TERMS',
  PRIVACY = 'PRIVACY',
  KVKK = 'KVKK',
}

/**
 * LegalConsent entity for tracking user consent to legal documents
 * 
 * Features:
 * - Version tracking for each document type
 * - IP and user agent tracking
 * - Immutable records (no updates, only new consents)
 */
@Entity('legal_consents')
@Index('idx_legal_consent_user', ['user_id'])
@Index('idx_legal_consent_doc', ['doc'])
@Index('idx_legal_consent_accepted_at', ['accepted_at'])
export class LegalConsent extends BaseEntity {
  @Column({ type: 'uuid', comment: 'User ID' })
  user_id!: string;

  @Column({ type: 'enum', enum: LegalDocumentType, comment: 'Document type' })
  doc!: LegalDocumentType;

  @Column({ type: 'varchar', length: 50, comment: 'Document version (e.g., 1.0.0, 2023-01-15)' })
  version!: string;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP', comment: 'When consent was given' })
  accepted_at!: Date;

  @Column({ type: 'varchar', length: 45, nullable: true, comment: 'Client IP address' })
  ip!: string | null;

  @Column({ type: 'text', nullable: true, comment: 'User agent string' })
  user_agent!: string | null;

  // Relations
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;
}
