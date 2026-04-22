import { Component, OnInit } from '@angular/core';
import { Observable, catchError, of, map } from 'rxjs';
import { ProductService } from '../../../../core/services/product';
import { Product } from '../../../../core/models/product.model';

@Component({
  selector: 'app-reports-page',
  templateUrl: './reports-page.html',
  standalone: false
})
export class ReportsPage implements OnInit {
  productSales$: Observable<any[]> | undefined;
  lowStockProducts$: Observable<Product[]> | undefined;

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    console.log('ReportsPage initialized');
    this.productSales$ = this.productService.getProductSales().pipe(
      map(data => {
        console.log('Product Sales API Response:', data);
        return data;
      }),
      catchError(err => {
        console.error('Error fetching sales data:', err);
        return of([]);
      })
    );
    this.lowStockProducts$ = this.productService.getLowStockProducts().pipe(
      map(data => {
        console.log('Low Stock API Response:', data);
        return data;
      }),
      catchError(err => {
        console.error('Error fetching low stock data:', err);
        return of([]);
      })
    );
  }
}
