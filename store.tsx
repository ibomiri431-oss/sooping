import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, Order, UserRole, View, User } from './types';

// API Configuration
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface AppState {
  view: View;
  setView: (view: View) => void;
  user: User | null;
  setUser: (user: User | null) => void;
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  wishlist: string[];
  selectedProduct: Product | null;
  setSelectedProduct: (p: Product | null) => void;
  addToCart: (p: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  toggleWishlist: (productId: string) => void;
  placeOrder: (phoneNumber: string, bonusToUse: number) => Promise<void>;
  approveOrder: (orderId: string) => Promise<void>;
  rejectOrder: (orderId: string) => Promise<void>;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  clearCart: () => void;
  login: (nickname: string, password: string) => Promise<boolean>;
  signup: (nickname: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const StoreContext = createContext<AppState | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [view, setView] = useState<View>('home');
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Initial Data Fetch
  useEffect(() => {
    fetchProducts();
  }, []);

  // Fetch orders when user changes or view changes to orders
  useEffect(() => {
    if (user && (view === 'user-orders' || (user.role === UserRole.ADMIN && view === 'home'))) { // simplified trigger
      fetchOrders();
    }
  }, [user, view]);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/products`);
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error("Failed to fetch products", err);
    }
  };

  const fetchOrders = async () => {
    if (!user) return;
    try {
      const url = `${API_URL}/orders?user_id=${user.nickname}&role=${user.role}`;
      const res = await fetch(url);
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error("Failed to fetch orders", err);
    }
  };

  const login = async (nickname: string, password: string) => {
    try {
      // Debugging URL
      console.log("Login Request to:", `${API_URL}/auth/login`);
      
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname, password })
      });
      
      if (res.ok) {
        const userData = await res.json();
        const appUser: User = {
          nickname: userData.email,
          role: userData.role as UserRole,
          balance: parseFloat(userData.balance || 0)
        };
        setUser(appUser);
        setView('home');
        if (appUser.role === UserRole.ADMIN) {
           // Fetch all data for admin?
           // The useEffect triggers fetchOrders
        }
        return true;
      } else {
        const errorData = await res.text();
        alert(`Giriş Başarısız! Sunucu Cevabı: ${res.status} - ${errorData}`);
        return false;
      }
    } catch (err) {
      console.error("Login failed", err);
      alert(`Bağlantı Hatası! Lütfen internetinizi ve API adresini kontrol edin.\nDetay: ${err}`);
      return false;
    }
  };

  const signup = async (nickname: string, password: string) => {
    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname, password })
      });
      if (res.ok) {
        const userData = await res.json();
        setUser({
          nickname: userData.email,
          role: UserRole.USER,
          balance: 0
        });
        setView('home');
        return true;
      } else {
        const errorData = await res.text();
        alert(`Kayıt Başarısız! Sunucu Cevabı: ${res.status} - ${errorData}`);
        return false;
      }
    } catch (err) {
      console.error("Signup failed", err);
      alert(`Bağlantı Hatası! Lütfen internetinizi ve API adresini kontrol edin.\nDetay: ${err}`);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setCart([]);
    setOrders([]);
    setView('auth');
  };

  const addProduct = async (data: Omit<Product, 'id'>) => {
    try {
      await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      fetchProducts();
    } catch (err) {
      console.error("Add product failed", err);
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' });
      fetchProducts();
    } catch (err) {
      console.error("Delete product failed", err);
    }
  };

  const placeOrder = async (phoneNumber: string, bonusToUse: number) => {
    if (!user) return;
    try {
      const orderData = {
        userId: user.nickname,
        phoneNumber,
        items: cart,
        totalPrice: cart.reduce((acc, item) => acc + (item.price * item.quantity), 0),
        bonusUsed: bonusToUse,
        orderCode: Math.random().toString(36).substr(2, 4).toUpperCase() // Simple client gen, or server logic
      };

      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });

      if (res.ok) {
        setCart([]);
        // Update user balance locally or refetch user?
        if (bonusToUse > 0) {
           setUser(prev => prev ? { ...prev, balance: prev.balance - bonusToUse } : null);
        }
        fetchOrders();
        setView('user-orders');
      }
    } catch (err) {
      console.error("Place order failed", err);
    }
  };

  const approveOrder = async (orderId: string) => {
    try {
      await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved' })
      });
      fetchOrders();
    } catch (err) {
      console.error("Approve failed", err);
    }
  };

  const rejectOrder = async (orderId: string) => {
    try {
       await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected' })
      });
      fetchOrders();
    } catch (err) {
      console.error("Reject failed", err);
    }
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => setCart(prev => prev.filter(item => item.id !== productId));
  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) removeFromCart(productId);
    else setCart(prev => prev.map(item => item.id === productId ? { ...item, quantity } : item));
  };
  const toggleWishlist = (productId: string) => setWishlist(prev => prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]);
  const clearCart = () => setCart([]);

  return (
    <StoreContext.Provider value={{
      view, setView, user, setUser, products, cart, orders, wishlist, selectedProduct, setSelectedProduct,
      addToCart, removeFromCart, updateCartQuantity, toggleWishlist, clearCart,
      placeOrder, approveOrder, rejectOrder, addProduct, deleteProduct,
      login, signup, logout
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};
