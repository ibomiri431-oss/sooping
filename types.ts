
export type OrderStatus = 'pending' | 'approved' | 'rejected';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  category?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface User {
  nickname: string;
  password?: string;
  role: UserRole;
  balance: number; // Kullanıcının birikmiş bonusu
}

export interface Order {
  id: string;
  orderCode: string; // 4 haneli benzersiz sipariş kodu
  userId: string;
  items: CartItem[];
  totalPrice: number;
  bonusUsed: number; // Bu siparişte kullanılan bonus miktarı
  phoneNumber: string;
  status: OrderStatus;
  createdAt: number;
}

export type View = 'home' | 'product-detail' | 'cart' | 'user-orders' | 'admin-panel' | 'login' | 'auth' | 'settings' | 'wishlist';

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user'
}
