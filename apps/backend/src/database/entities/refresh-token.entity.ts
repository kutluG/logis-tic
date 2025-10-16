import { Column, Entity, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

/**
 * RefreshToken entity for JWT refresh token rotation and family tracking
 * 
 * Security features:
 * - Stores only SHA-256 hash of the token
 * - Tracks token families via replaced_by for reuse detection
 * - Device fingerprinting for additional security
 * - IP and user agent tracking
 */
@Entity('refresh_tokens')
@Index('idx_refresh_tokens_user', ['user_id'])
@Index('idx_refresh_tokens_token_hash', ['token_hash'])
@Index('idx_refresh_tokens_jti', ['jti'])
export class RefreshToken extends BaseEntity {
  @Column({ type: 'uuid', comment: 'JWT ID (jti) claim' })
  jti!: string;

  @Column({ type: 'uuid', name: 'user_id' })
  user_id!: string;

  @Column({ type: 'varchar', length: 64, comment: 'SHA-256 hash of the refresh token' })
  token_hash!: string;

  @Column({ type: 'timestamptz', comment: 'Token issued at timestamp' })
  issued_at!: Date;

  @Column({ type: 'timestamptz', comment: 'Token expiration timestamp' })
  expires_at!: Date;

  @Column({ type: 'varchar', length: 45, nullable: true, comment: 'Client IP address (IPv4/IPv6)' })
  ip!: string | null;

  @Column({ type: 'text', nullable: true, comment: 'User agent string' })
  user_agent!: string | null;

  @Column({ type: 'varchar', length: 64, nullable: true, comment: 'SHA-256 hash of device fingerprint' })
  device_fingerprint!: string | null;

  @Column({ type: 'boolean', default: false, comment: 'Token has been revoked' })
  is_revoked!: boolean;

  @Column({ type: 'uuid', nullable: true, comment: 'JTI of token that replaced this one' })
  replaced_by!: string | null;

  // Relations
  @ManyToOne(() => User, user => user.refresh_tokens, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;
}
