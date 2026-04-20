import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CartService } from '../../../../core/services/cart';
import { OrderService } from '../../../../core/services/order';
import { Router } from '@angular/router';
import { Order } from '../../../../core/models/order.model';
import { CartItem } from '../../../../core/models/cart-item.model';

@Component({
  selector: 'app-payment-page',
  templateUrl: './payment-page.html',
  styleUrls: ['./payment-page.css'],
  standalone: false
})
export class PaymentPage implements OnInit {
  paymentForm: FormGroup;
  totalAmount: number = 0;
  isProcessing: boolean = false;

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) {
    this.totalAmount = this.cartService.getTotal() * 1.10; // with tax
    
    this.paymentForm = this.fb.group({
      cardName: ['', [Validators.required]],
      cardNumber: ['', [Validators.required]],
      expiry: ['', [Validators.required]],
      cvc: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    if(this.cartService.getItemCount() === 0) {
      this.router.navigate(['/cart']);
    }
  }

  processPayment() {
    if (this.paymentForm.valid) {
      this.isProcessing = true;
      
      // Mock processing delay
      setTimeout(() => {
        const cartItems: CartItem[] = [];
        this.cartService.cartItems$.subscribe(items => cartItems.push(...items)).unsubscribe();

        this.orderService.addOrder('Credit Card').subscribe({
          next: () => {
            this.cartService.clearCart();
            this.isProcessing = false;
            
            // Navigate to history or success
            this.router.navigate(['/orders']);
          },
          error: (err) => {
             this.isProcessing = false;
             alert('Payment failed or cart is empty');
          }
        });
      }, 1500);
    }
  }
}
