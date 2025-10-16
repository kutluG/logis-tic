import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from './base.entity';

/**
 * AuditLog entity for comprehensive audit trail
 * 
 * Features:
 * - Records all critical actions
 * - Captures actor (user or system)
 * - Tracks resource type and ID
 * - IP and user agent tracking
 * - Request ID correlation
 * - JSON metadata for flexible data
 * - PII minimization
 */
@Entity('audit_logs')
@Index('idx_audit_actor_user', ['actor_user_id'])
@Index('idx_audit_action', ['action'])
@Index('idx_audit_resource', ['resource_type', 'resource_id'])
@Index('idx_audit_timestamp', ['timestamp'])
@Index('idx_audit_request_id', ['request_id'])
export class AuditLog extends BaseEntity {
  @Column({ type: 'uuid', nullable: true, comment: 'User ID of the actor (null for system)' })
  actor_user_id!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true, comment: 'Role of the actor' })
  actor_role!: string | null;

  @Column({ type: 'varchar', length: 100, comment: 'Action performed (e.g., LOGIN_SUCCESS, LOGOUT)' })
  action!: string;

  @Column({ type: 'varchar', length: 100, nullable: true, comment: 'Resource type (e.g., USER, TOKEN)' })
  resource_type!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true, comment: 'Resource ID' })
  resource_id!: string | null;

  @Column({ type: 'varchar', length: 45, nullable: true, comment: 'Client IP address' })
  ip!: string | null;

  @Column({ type: 'text', nullable: true, comment: 'User agent string' })
  user_agent!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true, comment: 'Request ID for correlation' })
  request_id!: string | null;

  @Column({ type: 'jsonb', nullable: true, comment: 'Additional metadata (PII minimized)' })
  metadata!: Record<string, any> | null;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP', comment: 'Timestamp of the action' })
  timestamp!: Date;
}
