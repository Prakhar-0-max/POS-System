import { Component, OnInit } from '@angular/core';
import { CartService } from '../../../../core/services/cart';
import { CartItem } from '../../../../core/models/cart-item.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-cart-page',
  templateUrl: './cart-page.html',
  styleUrls: ['./cart-page.css'],
  standalone: false
})
export class CartPage implements OnInit {
  cartItems$: Observable<CartItem[]>;

  constructor(public cartService: CartService) {
    this.cartItems$ = this.cartService.cartItems$;
  }

  ngOnInit(): void {}

  updateQuantity(productId: string | number, quantity: number) {
    this.cartService.updateQuantity(productId, quantity);
  }

  removeItem(productId: string | number) {
    this.cartService.removeFromCart(productId);
  }

  clearCart() {
    this.cartService.clearCart();
  }
}
