import { Injectable } from '@angular/core';
import { Order } from '../models/order.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private orders = new BehaviorSubject<Order[]>([]);
  orders$ = this.orders.asObservable();
  private apiUrl = 'http://localhost:8080/api/orders';

  constructor(private http: HttpClient, private authService: AuthService) {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.fetchOrders();
      } else {
        this.orders.next([]);
      }
    });
  }

  private fetchOrders() {
    const user = this.authService.currentUserValue;
    if (!user) return;
    this.http.get<Order[]>(`${this.apiUrl}/user/${user.id}`).subscribe({
      next: (data) => this.orders.next(data)
    });
  }

  addOrder(paymentMethod: string): Observable<Order> {
    const user = this.authService.currentUserValue;
    if (!user) throw new Error("Not logged in");
    
    const request = { userId: user.id, paymentMethod };
    return this.http.post<Order>(this.apiUrl, request);
  }

  refreshOrders() {
    this.fetchOrders();
  }
}
