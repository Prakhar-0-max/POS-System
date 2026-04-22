import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { CartItem } from '../models/cart-item.model';
import { Product } from '../models/product.model';
import { AuthService } from './auth';
import { ToastService } from './toast';

@Injectable({ providedIn: 'root' })
export class CartService {
  private cartItems = new BehaviorSubject<CartItem[]>([]);
  cartItems$ = this.cartItems.asObservable();
  private apiUrl = 'http://localhost:8080/api/carts';

  constructor(private http: HttpClient, private authService: AuthService, private toastService: ToastService) {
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
      next: (cart) => this.cartItems.next(cart.items || []),
      error: (e) => console.error('Failed to fetch cart', e)
    });
  }

  addToCart(product: Product, quantity: number = 1) {
    const user = this.authService.currentUserValue;
    if (!user) {
      this.toastService.showWarning("Please login first to add items to cart!");
      return;
    }
    
    // Optimistic update
    const currentItems = [...this.cartItems.value];
    const existingIndex = currentItems.findIndex(i => i.product.id == product.id);
    
    if (existingIndex > -1) {
      currentItems[existingIndex] = {
        ...currentItems[existingIndex],
        quantity: currentItems[existingIndex].quantity + quantity,
        subtotal: currentItems[existingIndex].product.price * (currentItems[existingIndex].quantity + quantity)
      };
    } else {
      currentItems.push({ product, quantity, subtotal: product.price * quantity });
    }
    this.cartItems.next(currentItems);

    this.http.post<any>(`${this.apiUrl}/${user.id}/items`, { productId: product.id, quantity }).subscribe({
      next: (cart) => {
        this.cartItems.next(cart.items || []);
        this.toastService.showSuccess(`${product.name} added to cart`, 'Cart Updated');
      },
      error: (e) => {
        console.error('Failed to add to cart', e);
        this.toastService.showError('Failed to add to cart');
        this.fetchCart(); // Revert on failure
      }
    });
  }

  removeFromCart(productId: string | number) {
    const user = this.authService.currentUserValue;
    if (!user) return;
    
    let currentItems = [...this.cartItems.value];
    const item = currentItems.find(i => i.product.id == productId);
    if (!item) return;
    
    // Optimistic removal
    this.cartItems.next(currentItems.filter(i => i.product.id != productId));

    if (!item.id) {
       this.fetchCart(); // fallback
       return;
    }

    this.http.delete<any>(`${this.apiUrl}/${user.id}/items/${item.id}`).subscribe({
      next: (cart) => {
        this.cartItems.next(cart.items || []);
        this.toastService.showInfo(`${item.product.name} removed from cart`, 'Item Removed');
      },
      error: (e) => {
        console.error('Failed to remove from cart', e);
        this.toastService.showError('Failed to remove from cart');
        this.fetchCart();
      }
    });
  }

  updateQuantity(productId: string | number, quantity: number) {
    const user = this.authService.currentUserValue;
    if (!user) return;
    
    quantity = Number(quantity);
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    const currentItems = [...this.cartItems.value];
    const itemIndex = currentItems.findIndex(i => i.product.id == productId);
    if (itemIndex === -1) return;
    
    const item = currentItems[itemIndex];
    if (!item.id) {
       // Item might still be adding
       console.warn("Item ID missing, syncing from server...");
       this.fetchCart();
       return;
    }

    // Optimistic update
    currentItems[itemIndex] = {
      ...item,
      quantity,
      subtotal: item.product.price * quantity
    };
    this.cartItems.next(currentItems);

    this.http.put<any>(`${this.apiUrl}/${user.id}/items/${item.id}`, { quantity }).subscribe({
      next: (cart) => this.cartItems.next(cart.items || []),
      error: (e) => {
         console.error('Failed to update quantity', e);
         this.toastService.showError('Failed to update quantity');
         this.fetchCart();
      }
    });
  }

  clearCart() {
    const user = this.authService.currentUserValue;
    if (!user) return;
    
    // Optimistic clear
    this.cartItems.next([]);
    
    this.http.delete(`${this.apiUrl}/${user.id}/clear`).subscribe({
      next: () => {
        this.cartItems.next([]);
        this.toastService.showWarning('Your cart has been cleared.', 'Cart Cleared');
      },
      error: (e) => {
        console.error('Failed to clear cart', e);
        this.toastService.showError('Failed to clear cart');
        this.fetchCart();
      }
    });
  }

  getTotal(): number {
    return this.cartItems.value.reduce((sum, item) => sum + item.subtotal, 0);
  }

  getItemCount(): number {
    return this.cartItems.value.reduce((count, item) => count + item.quantity, 0);
  }
}
