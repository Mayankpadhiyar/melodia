// ============================================================
// src/features/orders/slice.js
// Orders state management
// ============================================================

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { generateId, getEstimatedDelivery, storage } from "../../utils";
import { ORDER_STATUS, STORAGE_KEYS } from "../../constants";

const loadPersistedOrders = () => {
  return storage.get(STORAGE_KEYS.ORDERS) || [];
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const placeOrder = createAsyncThunk(
  "orders/place",
  async ({ items, totals, address, paymentMethod }, { rejectWithValue }) => {
    try {
      // Simulate payment processing
      await new Promise((r) => setTimeout(r, 2000));

      // Simulate occasional payment failure (10% chance)
      if (Math.random() < 0.05) {
        return rejectWithValue("Payment declined. Please try a different payment method.");
      }

      const order = {
        id: `ORD-${generateId().toUpperCase().slice(0, 8)}`,
        items: items.map((i) => ({ ...i })),
        totals,
        address,
        paymentMethod,
        status: ORDER_STATUS.CONFIRMED,
        placedAt: new Date().toISOString(),
        estimatedDelivery: getEstimatedDelivery(5),
        trackingNumber: `TRK${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      };

      return order;
    } catch {
      return rejectWithValue("Failed to place order. Please try again.");
    }
  }
);

export const fetchOrders = createAsyncThunk(
  "orders/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      await new Promise((r) => setTimeout(r, 500));
      // In a real app, fetch from API filtered by userId
      return loadPersistedOrders();
    } catch {
      return rejectWithValue("Failed to load orders.");
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const ordersSlice = createSlice({
  name: "orders",
  initialState: {
    list: loadPersistedOrders(),
    currentOrder: null,
    isLoading: false,
    isPlacing: false,
    error: null,
  },
  reducers: {
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
    clearOrderError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ── Place Order ──
    builder
      .addCase(placeOrder.pending, (state) => {
        state.isPlacing = true;
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.isPlacing = false;
        state.currentOrder = action.payload;
        state.list.unshift(action.payload);
        storage.set(STORAGE_KEYS.ORDERS, state.list);
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.isPlacing = false;
        state.error = action.payload;
      });

    // ── Fetch Orders ──
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.list = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCurrentOrder, clearOrderError } = ordersSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectOrders = (state) => state.orders.list;
export const selectCurrentOrder = (state) => state.orders.currentOrder;
export const selectOrdersLoading = (state) => state.orders.isLoading;
export const selectOrderPlacing = (state) => state.orders.isPlacing;
export const selectOrderError = (state) => state.orders.error;

export default ordersSlice.reducer;
