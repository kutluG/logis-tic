import { Column, Entity, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

/**
 * OTP channel types
 */
export enum OtpChannel {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
}

/**
 * OTP purpose types
 */
export enum OtpPurpose {
  SIGNUP = 'SIGNUP',
  LOGIN = 'LOGIN',
  RESET = 'RESET',
}

/**
 * OtpCode entity for email/SMS verification
 * 
 * Security features:
 * - Stores only SHA-256 hash of the OTP code
 * - TTL of 10 minutes
 * - Max 5 verification attempts
 * - Rate limiting on send per destination
 * - IP and user agent tracking
 */
@Entity('otp_codes')
@Index('idx_otp_destination', ['destination'])
@Index('idx_otp_expires_at', ['expires_at'])
@Index('idx_otp_consumed_at', ['consumed_at'])
export class OtpCode extends BaseEntity {
  @Column({ type: 'uuid', nullable: true, comment: 'User ID if user exists' })
  user_id!: string | null;

  @Column({ type: 'enum', enum: OtpChannel, comment: 'Delivery channel' })
  channel!: OtpChannel;

  @Column({ type: 'varchar', length: 255, comment: 'Email or E.164 phone number' })
  destination!: string;

  @Column({ type: 'varchar', length: 64, comment: 'SHA-256 hash of the OTP code' })
  code_hash!: string;

  @Column({ type: 'enum', enum: OtpPurpose, comment: 'Purpose of the OTP' })
  purpose!: OtpPurpose;

  @Column({ type: 'timestamptz', comment: 'OTP expiration timestamp' })
  expires_at!: Date;

  @Column({ type: 'timestamptz', nullable: true, comment: 'When OTP was consumed' })
  consumed_at!: Date | null;

  @Column({ type: 'int', default: 0, comment: 'Number of verification attempts' })
  attempts!: number;

  @Column({ type: 'varchar', length: 45, nullable: true, comment: 'Client IP address' })
  ip!: string | null;

  @Column({ type: 'text', nullable: true, comment: 'User agent string' })
  user_agent!: string | null;

  // Relations
  @ManyToOne(() => User, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User | null;
}
