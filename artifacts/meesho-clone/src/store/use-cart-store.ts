import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Local cart state for guests. Logged in users will rely on the backend API.
export interface LocalCartItem {
  productId: number;
  quantity: number;
  size?: string;
  color?: string;
  price: number;
  name: string;
  image?: string;
}

interface CartState {
  items: LocalCartItem[];
  addItem: (item: LocalCartItem) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (newItem) => {
        set((state) => {
          const existing = state.items.find(i => i.productId === newItem.productId);
          if (existing) {
            return {
              items: state.items.map(i => 
                i.productId === newItem.productId 
                  ? { ...i, quantity: i.quantity + newItem.quantity }
                  : i
              )
            };
          }
          return { items: [...state.items, newItem] };
        });
      },
      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter(i => i.productId !== productId)
        }));
      },
      updateQuantity: (productId, quantity) => {
        set((state) => ({
          items: state.items.map(i => 
            i.productId === productId ? { ...i, quantity } : i
          )
        }));
      },
      clearCart: () => set({ items: [] }),
      getTotal: () => {
        return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
      }
    }),
    {
      name: 'meesho-guest-cart',
    }
  )
);
