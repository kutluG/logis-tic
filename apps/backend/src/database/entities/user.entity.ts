import { Column, Entity, OneToMany, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { Shipment } from './shipment.entity';
import type { Bid } from './bid.entity';
import type { Review } from './review.entity';
import type { Message } from './message.entity';
import type { RefreshToken } from './refresh-token.entity';

export enum UserRole {
  SHIPPER = 'SHIPPER',
  CARRIER_ADMIN = 'CARRIER_ADMIN',
  DRIVER = 'DRIVER',
  ADMIN = 'ADMIN',
  FINANCE = 'FINANCE',
  SUPPORT = 'SUPPORT',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  BLOCKED = 'BLOCKED',
  PENDING = 'PENDING',
}

@Entity('users')
export class User extends BaseEntity {
  @Column({ type: 'varchar', length: 255, unique: true })
  @Index('idx_users_email')
  email!: string;

  @Column({ type: 'varchar', length: 255 })
  password_hash!: string;

  @Column({ type: 'varchar', length: 100 })
  first_name!: string;

  @Column({ type: 'varchar', length: 100 })
  last_name!: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone!: string | null;

  @Column({ type: 'enum', enum: UserRole })
  role!: UserRole;

  @Column({ type: 'enum', enum: UserStatus, default: UserStatus.ACTIVE })
  status!: UserStatus;

  @Column({ type: 'uuid', nullable: true })
  company_id!: string | null;

  @Column({ type: 'boolean', default: false })
  email_verified!: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  last_login_at!: Date | null;

  // Relations
  @OneToMany('Shipment', 'shipper')
  shipments_created!: Shipment[];

  @OneToMany('Bid', 'carrier')
  bids_placed!: Bid[];

  @OneToMany('Review', 'reviewer')
  reviews_given!: Review[];

  @OneToMany('Review', 'reviewed_user')
  reviews_received!: Review[];

  @OneToMany('Message', 'sender')
  messages_sent!: Message[];

  @OneToMany('Message', 'recipient')
  messages_received!: Message[];

  @OneToMany('RefreshToken', 'user')
  refresh_tokens!: RefreshToken[];
}
