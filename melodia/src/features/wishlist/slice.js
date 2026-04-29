// ============================================================
// src/features/wishlist/slice.js
// ============================================================

import { createSlice } from "@reduxjs/toolkit";
import { storage } from "../../utils";
import { STORAGE_KEYS } from "../../constants";

const load = () => storage.get(STORAGE_KEYS.WISHLIST, []);

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: { items: load() },
  reducers: {
    toggleWishlist: (state, action) => {
      const product = action.payload;
      const idx = state.items.findIndex((i) => i.id === product.id);
      if (idx !== -1) {
        state.items.splice(idx, 1);
      } else {
        state.items.push({
          id: product.id,
          name: product.name,
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.images?.[0] || "",
          rating: product.rating,
          brand: product.brand,
          category: product.category,
          stock: product.stock,
        });
      }
      storage.set(STORAGE_KEYS.WISHLIST, state.items);
    },
    clearWishlist: (state) => {
      state.items = [];
      storage.remove(STORAGE_KEYS.WISHLIST);
    },
  },
});

export const { toggleWishlist, clearWishlist } = wishlistSlice.actions;
export const selectWishlistItems = (state) => state.wishlist.items;
export const selectIsWishlisted = (id) => (state) =>
  state.wishlist.items.some((i) => i.id === id);
export default wishlistSlice.reducer;
