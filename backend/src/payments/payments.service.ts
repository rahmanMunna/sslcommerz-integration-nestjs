import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { Payment } from './payment.entity.js';
import { Order } from '../orders/order.entity.js';
import { allowedSourcesFor, PaymentStatus } from './payment-status.js';


type PaymentPatch = Partial<
  Pick<Payment, 'sessionKey' | 'valId' | 'bankTranId' | 'failureReason'>
>;

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment) private readonly payments: Repository<Payment>,
  ) {}

  /** Create a new attempt in INITIATED. Called BEFORE we talk to the gateway. */
  async createAttempt(order: Order): Promise<Payment> {
    const payment = this.payments.create({
      // SSLCommerz limit is 30 chars: "PAY_" + 20 hex chars = 24
      tranId: `PAY_${randomUUID().replace(/-/g, '').slice(0, 20)}`,
      orderId: order.id,
      amountMinor: order.amountMinor,
      currency: order.currency,
      status: PaymentStatus.INITIATED,
    });
    return this.payments.save(payment);
  }

  /**
   * Atomic compare-and-set state change.
   * Returns true ONLY for the single caller that actually moved the state.
   */
  async transition(
    paymentId: string,
    to: PaymentStatus,
    patch: PaymentPatch = {},
  ): Promise<boolean> {
    const from = allowedSourcesFor(to);
    if (from.length === 0) return false;

    const result = await this.payments
      .createQueryBuilder()
      .update(Payment)
      .set({ ...patch, status: to })
      .where('id = :id', { id: paymentId })
      .andWhere('status IN (:...from)', { from })
      .execute();

    return result.affected === 1;
  }

  findByTranId(tranId: string): Promise<Payment | null> {
    return this.payments.findOne({ where: { tranId } });
  }
}