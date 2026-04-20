export interface User {
  id: string | number;
  name: string;
  email: string;
  role: 'admin' | 'cashier';
}
