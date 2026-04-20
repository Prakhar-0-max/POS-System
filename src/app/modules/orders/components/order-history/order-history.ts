import { Component, OnInit } from '@angular/core';
import { OrderService } from '../../../../core/services/order';
import { Order } from '../../../../core/models/order.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-order-history',
  templateUrl: './order-history.html',
  styleUrls: ['./order-history.css'],
  standalone: false
})
export class OrderHistory implements OnInit {
  orders$: Observable<Order[]>;

  constructor(private orderService: OrderService) {
    this.orders$ = this.orderService.orders$;
  }

  ngOnInit(): void {}
}
