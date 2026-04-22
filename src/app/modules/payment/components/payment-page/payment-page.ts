import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CartService } from '../../../../core/services/cart';
import { OrderService } from '../../../../core/services/order';
import { Router } from '@angular/router';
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

  selectedMethod: 'Card' | 'Cash' | 'UPI' = 'Card';
  receivedAmount: number = 0;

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
    // Initialize received amount safely
    this.receivedAmount = this.totalAmount;
  }

  setMethod(method: 'Card' | 'Cash' | 'UPI') {
    this.selectedMethod = method;
  }

  get changeAmount(): number {
    return Math.max(0, this.receivedAmount - this.totalAmount);
  }

  get isPaymentValid(): boolean {
    if (this.selectedMethod === 'Card') {
      return this.paymentForm.valid;
    } else if (this.selectedMethod === 'Cash') {
      return this.receivedAmount >= this.totalAmount;
    } else if (this.selectedMethod === 'UPI') {
      return true; // Mock UPI allows immediate checkout
    }
    return false;
  }

  processPayment() {
    if (this.isPaymentValid) {
      this.isProcessing = true;
      
      // Mock processing delay
      setTimeout(() => {
        const cartItems: CartItem[] = [];
        this.cartService.cartItems$.subscribe(items => cartItems.push(...items)).unsubscribe();

        this.orderService.addOrder(this.selectedMethod).subscribe({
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
