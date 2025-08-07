import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import Cookies from 'js-cookie';
import { Product, CartItem, Cart } from '@/types';

interface CartState {
  items: CartItem[];
  total: number;
}

const getInitialCart = (): CartItem[] => {
  if (typeof window !== 'undefined') {
    const storedCart = Cookies.get('cart');
    if (storedCart) {
      try {
        const parsed = JSON.parse(storedCart);
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        console.error('Error parsing cart from cookies:', error);
        return [];
      }
    }
  }
  return [];
};

const getInitialTotal = (items: CartItem[]) => {
  if (!items || !Array.isArray(items)) return 0;
  return items.reduce((sum: number, item: any) => sum + (item.product.price * item.quantity), 0);
};

const initialState: CartState = {
  items: getInitialCart(),
  total: getInitialTotal(getInitialCart()),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<Product>) => {
      // Ensure items is an array
      if (!Array.isArray(state.items)) {
        state.items = [];
      }
      
      const existingItem = state.items.find(item => item.product._id === action.payload._id);
      
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({ product: action.payload, quantity: 1 });
      }
      
      state.total = state.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
      if (typeof window !== 'undefined') {
        Cookies.set('cart', JSON.stringify(state.items), { expires: 7, secure: true, sameSite: 'strict' });
      }
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      // Ensure items is an array
      if (!Array.isArray(state.items)) {
        state.items = [];
      }
      
      state.items = state.items.filter(item => item.product._id !== action.payload);
      state.total = state.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
      if (typeof window !== 'undefined') {
        Cookies.set('cart', JSON.stringify(state.items), { expires: 7, secure: true, sameSite: 'strict' });
      }
    },
    updateQuantity: (state, action: PayloadAction<{ productId: string; quantity: number }>) => {
      // Ensure items is an array
      if (!Array.isArray(state.items)) {
        state.items = [];
      }
      
      const item = state.items.find(item => item.product._id === action.payload.productId);
      if (item) {
        if (action.payload.quantity <= 0) {
          state.items = state.items.filter(item => item.product._id !== action.payload.productId);
        } else {
          item.quantity = action.payload.quantity;
        }
      }
      state.total = state.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
      if (typeof window !== 'undefined') {
        Cookies.set('cart', JSON.stringify(state.items), { expires: 7, secure: true, sameSite: 'strict' });
      }
    },
    clearCart: (state) => {
      state.items = [];
      state.total = 0;
      if (typeof window !== 'undefined') {
        Cookies.remove('cart');
      }
    },
    initializeCart: (state) => {
      // Ensure items is always an array
      if (!Array.isArray(state.items)) {
        state.items = [];
        state.total = 0;
      } else if (state.items.length === 0) {
        state.total = 0;
      } else {
        // Recalculate total to ensure consistency
        state.total = state.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
      }
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart, initializeCart } = cartSlice.actions;
export default cartSlice.reducer; 