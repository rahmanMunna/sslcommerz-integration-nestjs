import { IsEmail, IsIn, IsString, Length, Matches } from 'class-validator';
import { PRODUCTS } from '../products.js';

export class CreateOrderDto {
  @IsIn(Object.keys(PRODUCTS))
  productId: string;

  @IsString()
  @Length(2, 50)
  customerName: string;

  @IsEmail()
  customerEmail: string;

  @Matches(/^01[3-9]\d{8}$/, { message: 'customerPhone must be a valid BD mobile number' })
  customerPhone: string;

  // Notice: NO amount field. The client cannot choose the price.
}