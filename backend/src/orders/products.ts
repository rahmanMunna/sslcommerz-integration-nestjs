// In a real app this is a products table. The point is: prices live on the SERVER.
export const PRODUCTS = {
  'premium-plan': { name: 'Premium plan (1 month)', priceMinor: 50000, currency: 'BDT' }, // ৳500.00
  'ebook-nestjs': { name: 'NestJS e-book',          priceMinor: 25000, currency: 'BDT' }, // ৳250.00
} as const;

export type ProductId = keyof typeof PRODUCTS;