import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { User } from './user.entity';

export enum MessageStatus {
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
}

@Entity('messages')
export class Message extends BaseEntity {
  @Column({ type: 'uuid' })
  sender_id!: string;

  @Column({ type: 'uuid' })
  recipient_id!: string;

  @Column({ type: 'uuid', nullable: true })
  shipment_id!: string | null;

  @Column({ type: 'varchar', length: 255 })
  subject!: string;

  @Column({ type: 'text' })
  body!: string;

  @Column({ type: 'enum', enum: MessageStatus, default: MessageStatus.SENT })
  status!: MessageStatus;

  @Column({ type: 'timestamptz', nullable: true })
  read_at!: Date | null;

  // Relations
  @ManyToOne('User', 'messages_sent')
  @JoinColumn({ name: 'sender_id' })
  sender!: User;

  @ManyToOne('User', 'messages_received')
  @JoinColumn({ name: 'recipient_id' })
  recipient!: User;
}
