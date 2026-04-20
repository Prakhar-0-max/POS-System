import { Injectable } from '@angular/core';
import { BehaviorSubject, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { CartItem } from '../models/cart-item.model';
import { Product } from '../models/product.model';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class CartService {
  private cartItems = new BehaviorSubject<CartItem[]>([]);
  cartItems$ = this.cartItems.asObservable();
  private apiUrl = 'http://localhost:8080/api/carts';

  constructor(private http: HttpClient, private authService: AuthService) {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.fetchCart();
      } else {
        this.cartItems.next([]);
      }
    });
  }

  private fetchCart() {
    const user = this.authService.currentUserValue;
    if (!user) return;
    this.http.get<any>(`${this.apiUrl}/${user.id}`).subscribe({
      next: (cart) => this.cartItems.next(cart.items || [])
    });
  }

  addToCart(product: Product, quantity: number = 1) {
    const user = this.authService.currentUserValue;
    if (!user) {
      alert("Please login first to add items to cart!");
      return;
    }
    this.http.post<any>(`${this.apiUrl}/${user.id}/items`, { productId: product.id, quantity }).subscribe({
      next: (cart) => this.cartItems.next(cart.items || [])
    });
  }

  removeFromCart(productId: string | number) {
    const user = this.authService.currentUserValue;
    if (!user) return;
    const item = this.cartItems.value.find(i => i.product.id == productId);
    if (!item || !item.id) return;
    this.http.delete<any>(`${this.apiUrl}/${user.id}/items/${item.id}`).subscribe({
      next: (cart) => this.cartItems.next(cart.items || [])
    });
  }

  updateQuantity(productId: string | number, quantity: number) {
    const user = this.authService.currentUserValue;
    if (!user) return;
    const item = this.cartItems.value.find(i => i.product.id == productId);
    if (!item || !item.id) return;
    this.http.put<any>(`${this.apiUrl}/${user.id}/items/${item.id}`, { quantity }).subscribe({
      next: (cart) => this.cartItems.next(cart.items || [])
    });
  }

  clearCart() {
    const user = this.authService.currentUserValue;
    if (!user) return;
    this.http.delete(`${this.apiUrl}/${user.id}/clear`).subscribe({
      next: () => this.cartItems.next([])
    });
  }

  getTotal(): number {
    return this.cartItems.value.reduce((sum, item) => sum + item.subtotal, 0);
  }

  getItemCount(): number {
    return this.cartItems.value.reduce((count, item) => count + item.quantity, 0);
  }
}
