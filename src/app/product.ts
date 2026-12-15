export const productsApiUrl = 'https://6abb6898b2118ed7abb887f8.mockapi.io/FAKE-API';

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  color: string;
  price: number;
  available: boolean;
  discountPercent: number;
}

export function priceInFils(product: Product): number {
  const originalPriceInFils = product.price * 1000;
  const percentToPay = 100 - product.discountPercent;
  const finalPriceInFils = originalPriceInFils * percentToPay / 100;
  return Math.round(finalPriceInFils);
}

export function salePrice(product: Product): number {
  const finalPriceInFils = priceInFils(product);
  return finalPriceInFils / 1000;
}
