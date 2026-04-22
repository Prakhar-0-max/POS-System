import { Component } from '@angular/core';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'],
  standalone: false
})
export class Sidebar {
  constructor(private authService: AuthService) {}
  
  menuItems = [
    { label: 'Dashboard', icon: 'bi-grid-1x2', route: '/dashboard' },
    { label: 'Products', icon: 'bi-box-seam', route: '/products' },
    { label: 'Cart Checkout', icon: 'bi-cart', route: '/cart' },
    { label: 'Order History', icon: 'bi-clock-history', route: '/orders' },
    { label: 'Reports', icon: 'bi-graph-up-arrow', route: '/reports' },
    { label: 'Profile', icon: 'bi-person', route: '/profile' }
  ];

  logout() {
    this.authService.logout();
  }
}
