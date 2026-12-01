import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './order.entity.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { ProductId, PRODUCTS } from './products.js';

@Injectable()
export class OrdersService {
  constructor(@InjectRepository(Order) private readonly orders: Repository<Order>) {}

  create(dto: CreateOrderDto): Promise<Order> {
    const product = PRODUCTS[dto.productId as ProductId]; // price comes from HERE
    const order = this.orders.create({
      productId: dto.productId,
      productName: product.name,
      amountMinor: product.priceMinor,
      currency: product.currency,
      customerName: dto.customerName,
      customerEmail: dto.customerEmail,
      customerPhone: dto.customerPhone,
    });
    return this.orders.save(order);
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orders.findOne({ where: { id }, relations: { payments: true } });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }
}