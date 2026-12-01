import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne,
  PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';
import { Order } from '../orders/order.entity.js';
import { PaymentStatus } from './payment-status.js';


@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** What we send to SSLCommerz as tran_id. UNIQUE = DB refuses duplicates. */
  @Column({ unique: true, length: 30 })
  tranId: string;

  @ManyToOne(() => Order, (order) => order.payments, { nullable: false })
  @JoinColumn({ name: 'orderId' })
  order: Relation<Order>;

  @Column()
  orderId: string;

  /** Which gateway handled this attempt — matters in lesson 7 (fallback). */
  @Column({ default: 'sslcommerz' })
  provider: string;

  /** Snapshot of what we ASKED the gateway to charge. Validation compares against this. */
  @Column({ type: 'integer' })
  amountMinor: number;

  @Column({ length: 3 })
  currency: string;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.INITIATED })
  status: PaymentStatus;

  // Filled in as the payment progresses
  @Column({ type: 'varchar', nullable: true }) sessionKey: string | null;
  @Column({ type: 'varchar', nullable: true }) valId: string | null;
  @Column({ type: 'varchar', nullable: true }) bankTranId: string | null;
  @Column({ type: 'varchar', nullable: true }) failureReason: string | null;

  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}