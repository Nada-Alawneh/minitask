import { Component, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Product, productsApiUrl, salePrice } from '../product';
import { CartService } from '../cart/cart.service';

@Component({
  selector: 'app-product-details',
  standalone: false,
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit {
  product = signal<Product | null>(null);
  errorMessage = signal('');
  salePrice = salePrice;

  constructor(private route: ActivatedRoute, private http: HttpClient, protected cart: CartService) {}

  ngOnInit(): void {
    const category = this.route.snapshot.paramMap.get('category');
    const id = this.route.snapshot.paramMap.get('id');

    const validCategory = category === 'makeup' || category === 'skincare';
    if (!validCategory || !id) {
      this.errorMessage.set('Product not found.');
      return;
    }

    const url = productsApiUrl + '/' + category + '/' + encodeURIComponent(id);

    this.http.get<Product>(url).subscribe({
      next: product => this.product.set(product),
      error: (error) => {
        if (error.status === 404) {
          this.errorMessage.set('Product not found.');
          return;
        }
        this.errorMessage.set('Could not load the product. Refresh the page to try again.');
      }
    });
  }
}
