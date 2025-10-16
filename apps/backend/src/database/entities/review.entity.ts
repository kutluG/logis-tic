import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import type { User } from './user.entity';

@Entity('reviews')
export class Review extends BaseEntity {
  @Column({ type: 'uuid' })
  shipment_id!: string;

  @Column({ type: 'uuid' })
  reviewer_id!: string;

  @Column({ type: 'uuid' })
  reviewed_user_id!: string;

  @Column({ type: 'integer' })
  rating!: number;

  @Column({ type: 'text', nullable: true })
  comment!: string | null;

  // Relations
  @ManyToOne('User', 'reviews_given')
  @JoinColumn({ name: 'reviewer_id' })
  reviewer!: User;

  @ManyToOne('User', 'reviews_received')
  @JoinColumn({ name: 'reviewed_user_id' })
  reviewed_user!: User;
}
