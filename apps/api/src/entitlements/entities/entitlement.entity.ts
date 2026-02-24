import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Order } from '../../orders/entities/order.entity';
import { Report } from '../../reports/entities/report.entity';

@Entity('entitlements')
export class Entitlement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'order_id' })
  orderId: string;

  @ManyToOne(() => Order)
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ name: 'report_id', nullable: true })
  reportId: string;

  @ManyToOne(() => Report, { nullable: true })
  @JoinColumn({ name: 'report_id' })
  report: Report;

  @Column({ name: 'granted_at', type: 'timestamptz' })
  grantedAt: Date;
}
