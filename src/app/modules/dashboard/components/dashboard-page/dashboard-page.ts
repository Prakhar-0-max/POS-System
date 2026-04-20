import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { ProductService } from '../../../../core/services/product';
import { OrderService } from '../../../../core/services/order';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { Chart, registerables } from 'chart.js';

interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
}

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard-page',
  templateUrl: './dashboard-page.html',
  styleUrls: ['./dashboard-page.css'],
  standalone: false
})
export class DashboardPage implements OnInit, AfterViewInit {
  @ViewChild('salesChart') salesChartRef!: ElementRef;
  
  stats$: Observable<DashboardStats>;
  recentOrders$: Observable<any[]>;

  constructor(
    private productService: ProductService,
    private orderService: OrderService
  ) {
    this.stats$ = combineLatest([
      this.orderService.orders$,
      this.productService.getProducts()
    ]).pipe(
      map(([orders, products]) => {
        const totalOrders = orders.length;
        const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
        const totalProducts = products.length;
        return { totalOrders, totalRevenue, totalProducts };
      })
    );

    this.recentOrders$ = this.orderService.orders$.pipe(
      map(orders => [...orders].reverse().slice(0, 5))
    );
  }

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    if (this.salesChartRef) {
      new Chart(this.salesChartRef.nativeElement, {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
          datasets: [{
            label: 'Monthly Revenue',
            data: [1200, 1900, 3000, 5000, 4200, 6000, 8500],
            borderColor: '#4f46e5',
            backgroundColor: 'rgba(79, 70, 229, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
            x: { grid: { display: false } }
          }
        }
      });
    }
  }
}
