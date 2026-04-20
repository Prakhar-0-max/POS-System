import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth';
import { CartService } from '../../../core/services/cart';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css'],
  standalone: false
})
export class Navbar implements OnInit {
  currentUser$: Observable<User | null>;
  cartItemCount$: Observable<number>;

  constructor(
    private authService: AuthService,
    public cartService: CartService
  ) {
    this.currentUser$ = this.authService.currentUser$;
    this.cartItemCount$ = this.cartService.cartItems$.pipe(
      map(items => items.reduce((acc, item) => acc + item.quantity, 0))
    );
  }

  ngOnInit(): void {}

  logout() {
    this.authService.logout();
  }
}
