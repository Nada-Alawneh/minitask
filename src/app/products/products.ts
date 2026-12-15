import { Component, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Product, productsApiUrl, salePrice } from '../product';
import { CartService } from '../cart/cart.service';

@Component({
  selector: 'app-products',
  standalone: false,
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit {
  products = signal<Product[]>([]);
  loadError = signal(false);
  pendingRequests = signal(2);

  search = '';
  category = signal('');
  color = '';
  minimumPrice: number | null = null;
  maximumPrice: number | null = null;
  availableOnly = false;
  discountedOnly = false;
  sortOrder = '';
  salePrice = salePrice;

  constructor(private http: HttpClient, private route: ActivatedRoute, protected cart: CartService) {}

  get colors(): string[] {
    const colors: string[] = [];
    for (const product of this.products()) {
      if (!colors.includes(product.color)) {
        colors.push(product.color);
      }
    }
    return colors.sort();
  }

  get invalidPriceRange(): boolean {
    const min = this.minimumPrice;
    const max = this.maximumPrice;

    if (min !== null && min < 0) {
      return true;
    }
    if (max !== null && max < 0) {
      return true;
    }
    return min !== null && max !== null && min > max;
  }

  get visibleProducts(): Product[] {
    if (this.invalidPriceRange) {
      return [];
    }

    let results = this.products().slice();
    const searchText = this.search.trim().toLowerCase();
    const category = this.category();
    const min = this.minimumPrice;
    const max = this.maximumPrice;

    if (searchText) {
      results = results.filter(product => product.name.toLowerCase().includes(searchText));
    }
    if (category) {
      results = results.filter(product => product.category === category);
    }
    if (this.color) {
      results = results.filter(product => product.color === this.color);
    }
    if (min !== null) {
      results = results.filter(product => salePrice(product) >= min);
    }
    if (max !== null) {
      results = results.filter(product => salePrice(product) <= max);
    }
    if (this.availableOnly) {
      results = results.filter(product => product.available);
    }
    if (this.discountedOnly) {
      results = results.filter(product => product.discountPercent > 0);
    }

    if (this.sortOrder === 'low') {
      results.sort((first, second) => salePrice(first) - salePrice(second));
    }

    if (this.sortOrder === 'high') {
      results.sort((first, second) => salePrice(second) - salePrice(first));
    }

    return results;
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      const category = params.get('category');
      if (category === 'makeup' || category === 'skincare') {
        this.category.set(category);
      } else {
        this.category.set('');
      }
    });
    this.loadProducts('makeup');
    this.loadProducts('skincare');
  }

  loadProducts(category: string): void {
    const url = productsApiUrl + '/' + category;
    this.http.get<Product[]>(url).subscribe({
      next: (newProducts) => {
        const allProducts = this.products().concat(newProducts);
        this.products.set(allProducts);
        this.pendingRequests.set(this.pendingRequests() - 1);
      },
      error: () => {
        this.loadError.set(true);
        this.pendingRequests.set(this.pendingRequests() - 1);
      }
    });
  }
}
