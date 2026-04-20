import { CartItem } from './cart-item.model';

export interface Order {
  id: string | number;
  date: Date;
  items: CartItem[];
  totalAmount: number;
  status: 'completed' | 'pending' | 'cancelled';
  paymentMethod: string;
}
