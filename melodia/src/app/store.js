// ============================================================
// src/app/store.js
// Redux Toolkit store configuration
// ============================================================

import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/slice";
import productsReducer from "../features/products/slice";
import cartReducer from "../features/cart/slice";
import ordersReducer from "../features/orders/slice";
import wishlistReducer from "../features/wishlist/slice";
import uiReducer from "../features/ui/slice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productsReducer,
    cart: cartReducer,
    orders: ordersReducer,
    wishlist: wishlistReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore non-serializable values in specific actions
        ignoredActions: ["cart/setCart"],
      },
    }),
});

export default store;
