import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Products } from './products/products';
import { ProductDetails } from './product-details/product-details';
import { Cart } from './cart/cart';
import { Checkout } from './checkout/checkout';

const routes: Routes = [
  { path: '', redirectTo: 'products', pathMatch: 'full' },
  { path: 'products', component: Products, title: 'Products | Cosmetics Store' },
  { path: 'products/:category/:id', component: ProductDetails, title: 'Product Details | Cosmetics Store' },
  { path: 'cart', component: Cart, title: 'Cart | Cosmetics Store' },
  { path: 'checkout', component: Checkout, title: 'Checkout | Cosmetics Store' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
