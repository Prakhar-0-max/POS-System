import { Product } from './product.model';

export interface CartItem {
  id?: string | number;
  product: Product;
  quantity: number;
  subtotal: number;
}
