// ============================================================
// src/features/cart/slice.js
// Cart state management with persistence
// ============================================================

import { createSlice } from "@reduxjs/toolkit";
import { storage, calculateCartTotals } from "../../utils";
import { STORAGE_KEYS } from "../../constants";

// Load persisted cart from localStorage
const loadPersistedCart = () => {
  const items = storage.get(STORAGE_KEYS.CART, []);
  return items;
};

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: loadPersistedCart(),
    totals: calculateCartTotals(loadPersistedCart()),
    isOpen: false,
  },
  reducers: {
    /**
     * Add item to cart. If already present, increment quantity.
     * Validates against available stock.
     */
    addToCart: (state, action) => {
      const product = action.payload;
      const existingIndex = state.items.findIndex((i) => i.id === product.id);

      if (existingIndex !== -1) {
        const existing = state.items[existingIndex];
        const newQty = existing.quantity + (product.quantity || 1);
        // Stock validation
        if (newQty > product.stock) {
          state.items[existingIndex].quantity = product.stock;
        } else {
          state.items[existingIndex].quantity = newQty;
        }
      } else {
        state.items.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.images?.[0] || "",
          quantity: product.quantity || 1,
          stock: product.stock,
          brand: product.brand,
          category: product.category,
        });
      }

      cartSlice.caseReducers._persist(state);
    },

    /**
     * Remove item from cart completely
     */
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
      cartSlice.caseReducers._persist(state);
    },

    /**
     * Update quantity for a cart item
     * Enforces min=1, max=stock
     */
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find((i) => i.id === id);
      if (item) {
        if (quantity < 1) {
          // Remove if quantity goes below 1
          state.items = state.items.filter((i) => i.id !== id);
        } else {
          item.quantity = Math.min(quantity, item.stock);
        }
      }
      cartSlice.caseReducers._persist(state);
    },

    /**
     * Increment item quantity by 1
     */
    incrementQuantity: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload);
      if (item && item.quantity < item.stock) {
        item.quantity += 1;
      }
      cartSlice.caseReducers._persist(state);
    },

    /**
     * Decrement item quantity. Remove if goes to 0.
     */
    decrementQuantity: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload);
      if (item) {
        if (item.quantity <= 1) {
          state.items = state.items.filter((i) => i.id !== action.payload);
        } else {
          item.quantity -= 1;
        }
      }
      cartSlice.caseReducers._persist(state);
    },

    /**
     * Clear entire cart (e.g., after order placed)
     */
    clearCart: (state) => {
      state.items = [];
      cartSlice.caseReducers._persist(state);
    },

    /**
     * Sync cart from localStorage (e.g., after login)
     */
    syncCart: (state) => {
      state.items = loadPersistedCart();
      state.totals = calculateCartTotals(state.items);
    },

    toggleCart: (state) => {
      state.isOpen = !state.isOpen;
    },

    closeCart: (state) => {
      state.isOpen = false;
    },

    // Internal: persist to storage and recalculate totals
    _persist: (state) => {
      storage.set(STORAGE_KEYS.CART, state.items);
      state.totals = calculateCartTotals(state.items);
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  incrementQuantity,
  decrementQuantity,
  clearCart,
  syncCart,
  toggleCart,
  closeCart,
} = cartSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectCartItems = (state) => state.cart.items;
export const selectCartTotals = (state) => state.cart.totals;
export const selectCartIsOpen = (state) => state.cart.isOpen;
export const selectCartItemCount = (state) => state.cart.totals.itemCount;
export const selectIsInCart = (productId) => (state) =>
  state.cart.items.some((i) => i.id === productId);
export const selectCartItemById = (productId) => (state) =>
  state.cart.items.find((i) => i.id === productId);

export default cartSlice.reducer;
