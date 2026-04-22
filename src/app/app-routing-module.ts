import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', loadChildren: () => import('./modules/auth/auth-module').then(m => m.AuthModule) },
  { path: 'dashboard', canActivate: [authGuard], loadChildren: () => import('./modules/dashboard/dashboard-module').then(m => m.DashboardModule) },
  { path: 'products', canActivate: [authGuard], loadChildren: () => import('./modules/products/products-module').then(m => m.ProductsModule) },
  { path: 'cart', canActivate: [authGuard], loadChildren: () => import('./modules/cart/cart-module').then(m => m.CartModule) },
  { path: 'payment', canActivate: [authGuard], loadChildren: () => import('./modules/payment/payment-module').then(m => m.PaymentModule) },
  { path: 'orders', canActivate: [authGuard], loadChildren: () => import('./modules/orders/orders-module').then(m => m.OrdersModule) },
  { path: 'profile', canActivate: [authGuard], loadChildren: () => import('./modules/profile/profile-module').then(m => m.ProfileModule) },
  { path: 'reports', canActivate: [authGuard], loadChildren: () => import('./modules/reports/reports-module').then(m => m.ReportsModule) },
  { path: '**', redirectTo: 'dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
