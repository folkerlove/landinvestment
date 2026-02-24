import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Order } from '../../orders/entities/order.entity';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'order_id' })
  orderId: string;

  @ManyToOne(() => Order)
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ default: 'toss_payments' })
  provider: string;

  @Column({ name: 'provider_payment_key', unique: true, nullable: true })
  providerPaymentKey: string;

  @Column({ name: 'provider_order_id', unique: true, nullable: true })
  providerOrderId: string;

  @Column({ type: 'varchar', default: 'ready' })
  status: 'ready' | 'done' | 'failed' | 'canceled';

  @Column({ name: 'raw_payload', type: 'jsonb', nullable: true })
  rawPayload: Record<string, unknown>;

  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
  approvedAt: Date;
}
