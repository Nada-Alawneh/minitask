import { Component } from '@angular/core';
import { CartService } from './cart.service';
import { salePrice } from '../product';

@Component({
  selector: 'app-cart',
  standalone: false,
  templateUrl: './cart.html',
})
export class Cart {
  salePrice = salePrice;

  constructor(protected cart: CartService) {}
}
