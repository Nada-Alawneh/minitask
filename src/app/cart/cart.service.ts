import { Injectable, signal } from '@angular/core';
import { priceInFils, Product } from '../product';

interface CartItem {
  product: Product;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  items = signal<CartItem[]>([]);

  total(): number {
    let totalInFils = 0;
    for (const item of this.items()) {
      totalInFils += priceInFils(item.product) * item.quantity;
    }
    return totalInFils / 1000;
  }

  add(product: Product): void {
    if (!product.available) {
      return;
    }

    const items = this.items();
    const key = this.key(product);
    const existing = items.find(item => this.key(item.product) === key);
    if (existing) {
      this.setQuantity(product, existing.quantity + 1);
      return;
    }

    const newItem = { product, quantity: 1 };
    this.items.set(items.concat(newItem));
  }

  setQuantity(product: Product, quantity: number): void {
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      return;
    }

    const key = this.key(product);
    const items = this.items().slice();
    const index = items.findIndex(item => this.key(item.product) === key);
    if (index === -1) {
      return;
    }
    items[index] = { product, quantity };
    this.items.set(items);
  }

  remove(product: Product): void {
    const key = this.key(product);
    const remainingItems = this.items().filter(item => this.key(item.product) !== key);
    this.items.set(remainingItems);
  }

  key(product: Product): string {
    return product.category + '/' + product.id;
  }
}
