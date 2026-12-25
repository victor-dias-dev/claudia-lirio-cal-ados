"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";

export type CartItem = {
  productId: number;
  slug: string;
  name: string;
  size: number;
  quantity: number;
  priceCents: number;
  colorName: string;
  kind: string;
  colorHex: string;
};

type CartContextValue = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  updateQuantity: (productId: number, size: number, quantity: number) => void;
  removeItem: (productId: number, size: number) => void;
  clear: () => void;
  count: number;
  totalCents: number;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "claudia-lirio-cart";
const EMPTY_CART: CartItem[] = [];
const listeners = new Set<() => void>();
let memoryCart: CartItem[] = [];
let hydrated = false;

function emit() {
  for (const listener of listeners) listener();
}

function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  if (!hydrated) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      memoryCart = raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      memoryCart = [];
    }
    hydrated = true;
  }
  return memoryCart;
}

function writeCart(next: CartItem[]) {
  memoryCart = next;
  hydrated = true;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribe, readCart, () => EMPTY_CART);

  const value = useMemo<CartContextValue>(() => {
    const addItem = (item: CartItem) => {
      const current = readCart();
      const index = current.findIndex((row) => row.productId === item.productId && row.size === item.size);
      if (index === -1) {
        writeCart([...current, item]);
        return;
      }
      writeCart(
        current.map((row, i) =>
          i === index ? { ...row, quantity: Math.min(10, row.quantity + item.quantity) } : row,
        ),
      );
    };
    const updateQuantity = (productId: number, size: number, quantity: number) => {
      writeCart(
        readCart()
          .map((row) => (row.productId === productId && row.size === size ? { ...row, quantity } : row))
          .filter((row) => row.quantity > 0),
      );
    };
    const removeItem = (productId: number, size: number) => {
      writeCart(readCart().filter((row) => !(row.productId === productId && row.size === size)));
    };
    return {
      items,
      addItem,
      updateQuantity,
      removeItem,
      clear: () => writeCart([]),
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      totalCents: items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("Carrinho indisponível");
  return value;
}
