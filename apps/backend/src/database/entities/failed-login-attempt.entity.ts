import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from './base.entity';

/**
 * FailedLoginAttempt entity for tracking failed login attempts
 * 
 * Used for:
 * - Brute force detection
 * - Security monitoring
 * - Account lockout policies
 */
@Entity('failed_login_attempts')
@Index('idx_failed_login_email', ['email_tried'])
@Index('idx_failed_login_ip', ['ip'])
@Index('idx_failed_login_timestamp', ['timestamp'])
export class FailedLoginAttempt extends BaseEntity {
  @Column({ type: 'uuid', nullable: true, comment: 'User ID if user exists' })
  user_id!: string | null;

  @Column({ type: 'varchar', length: 255, comment: 'Email address used in login attempt' })
  email_tried!: string;

  @Column({ type: 'varchar', length: 45, comment: 'Client IP address (IPv4/IPv6)' })
  ip!: string;

  @Column({ type: 'text', nullable: true, comment: 'User agent string' })
  user_agent!: string | null;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP', comment: 'Timestamp of failed attempt' })
  timestamp!: Date;
}
