'use client';

import React, { createContext, use, useState, useCallback, useEffect } from 'react';
import { getProductById, type Product } from '@/lib/products';

// Orders are taken by phone, so the cart is an order list the customer reads out.
// Halı: size = 0, quantity = pieces. Yolluk: size = width in cm, quantity = length in metres.
export interface CartItem extends Product {
  quantity: number;
  size: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, size: number) => void;
  updateQuantity: (id: string, size: number, change: number) => void;
  total: number;
}

const STORAGE_KEY = 'evsev-siparis';

export const lineTotal = (item: CartItem) =>
  item.unit === 'm2' ? (item.size / 100) * item.quantity * item.price : item.quantity * item.price;

export const quantityStep = (item: Product) => (item.unit === 'm2' ? 0.5 : 1);

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Keep the list across reloads.
  useEffect(() => {
    try {
      const saved: { id: string; size: number; quantity: number }[] = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || '[]',
      );
      setItems(
        saved.flatMap((s) => {
          const product = getProductById(s.id);
          return product ? [{ ...product, size: s.size, quantity: s.quantity }] : [];
        }),
      );
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(items.map(({ id, size, quantity }) => ({ id, size, quantity }))),
      );
    } catch {}
  }, [items, loaded]);

  const addToCart = useCallback((product: Product, size: number) => {
    setItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex(
        (item) => item.id === product.id && item.size === size,
      );
      if (existingItemIndex > -1) {
        return prevItems.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: item.quantity + quantityStep(item) }
            : item,
        );
      } else {
        return [...prevItems, { ...product, quantity: 1, size }];
      }
    });
  }, []);

  const updateQuantity = useCallback(
    (id: string, size: number, change: number) => {
      setItems((prevItems) =>
        prevItems.reduce((acc, item) => {
          if (item.id === id && item.size === size) {
            const newQuantity = item.quantity + change * quantityStep(item);
            return newQuantity > 0
              ? [...acc, { ...item, quantity: newQuantity }]
              : acc;
          }
          return [...acc, item];
        }, [] as CartItem[]),
      );
    },
    [],
  );

  const total = items.reduce((acc, item) => acc + lineTotal(item), 0);

  return (
    <CartContext.Provider value={{ items, addToCart, updateQuantity, total }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = use(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
