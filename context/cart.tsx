import type { Product } from '@/data/products';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

export type CartItem = {
  product: Product;
  quantityKg: number; // for simplicity quantity in kilos
  deliveryDate?: string;
};

type CartContextType = {
  items: CartItem[];
  addToCart: (product: Product, quantityKg?: number, deliveryDate?: string) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantityKg: number) => void;
  clearCart: () => void;
  subtotalCLP: () => number;
};

const STORAGE_KEY = '@huertohogar_cart_v1';

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (v) {
        try {
          setItems(JSON.parse(v));
        } catch {
          // ignore
        }
      }
    });
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items)).catch(() => {});
  }, [items]);

  function addToCart(product: Product, quantityKg = 1, deliveryDate?: string) {
    setItems((prev) => {
      const existing = prev.find((it) => it.product.id === product.id);
      if (existing) {
        return prev.map((it) => (it.product.id === product.id ? { ...it, quantityKg: it.quantityKg + quantityKg } : it));
      }
      return [...prev, { product, quantityKg, deliveryDate }];
    });
  }

  function removeFromCart(productId: string) {
    setItems((prev) => prev.filter((it) => it.product.id !== productId));
  }

  function updateQuantity(productId: string, quantityKg: number) {
    setItems((prev) => prev.map((it) => (it.product.id === productId ? { ...it, quantityKg } : it)));
  }

  function clearCart() {
    setItems([]);
  }

  function subtotalCLP() {
    return items.reduce((s, it) => s + it.product.priceCLP * it.quantityKg, 0);
  }

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, subtotalCLP }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

export default CartProvider;
