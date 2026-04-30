// ============================================================
// src/features/products/slice.js
// Products state management
// ============================================================

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { filterProducts, sortProducts, paginate, totalPages, storage } from "../../utils";
import { PRODUCTS_PER_PAGE } from "../../constants";

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const fetchProducts = createAsyncThunk(
  "products/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      await new Promise((r) => setTimeout(r, 600));
      let products = storage.get("PRODUCTS");
      if (products) {
        const filtered = products.filter(p => p.id && p.id.length > 5);
        if (filtered.length !== products.length) {
          products = filtered;
          storage.set("PRODUCTS", products);
        }
      } else {
        const customProducts = storage.get("CUSTOM_PRODUCTS") || [];
        products = [...customProducts];
        storage.set("PRODUCTS", products);
      }
      return products;
    } catch {
      return rejectWithValue("Failed to load products.");
    }
  }
);

export const fetchProductById = createAsyncThunk(
  "products/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      await new Promise((r) => setTimeout(r, 400));
      const products = storage.get("PRODUCTS") || [];
      const product = products.find((p) => p.id === id);
      if (!product) return rejectWithValue("Product not found.");
      return product;
    } catch {
      return rejectWithValue("Failed to load product.");
    }
  }
);

export const createProduct = createAsyncThunk(
  "products/create",
  async (productData, { rejectWithValue }) => {
    try {
      await new Promise((r) => setTimeout(r, 600));
      const newProduct = { ...productData, id: `p${Date.now()}`, rating: 0, reviewCount: 0, tags: productData.tags || [] };

      const products = storage.get("PRODUCTS") || [];
      products.push(newProduct);
      storage.set("PRODUCTS", products);

      return newProduct;
    } catch {
      return rejectWithValue("Failed to create product.");
    }
  }
);

export const updateProduct = createAsyncThunk(
  "products/update",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      await new Promise((r) => setTimeout(r, 600));

      const products = storage.get("PRODUCTS") || [];
      const idx = products.findIndex((p) => p.id === id);
      if (idx !== -1) {
        products[idx] = { ...products[idx], ...data, id };
        storage.set("PRODUCTS", products);
      }

      return { id, ...data };
    } catch {
      return rejectWithValue("Failed to update product.");
    }
  }
);

export const deleteProduct = createAsyncThunk(
  "products/delete",
  async (id, { rejectWithValue }) => {
    try {
      await new Promise((r) => setTimeout(r, 400));

      const products = storage.get("PRODUCTS") || [];
      const filteredProducts = products.filter((p) => p.id !== id);
      if (filteredProducts.length !== products.length) {
        storage.set("PRODUCTS", filteredProducts);
      }

      return id;
    } catch {
      return rejectWithValue("Failed to delete product.");
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const loadPersistedProducts = () => {
  let products = storage.get("PRODUCTS");
  if (!products) {
    const custom = storage.get("CUSTOM_PRODUCTS") || [];
    products = [...custom];
  }
  return products;
};

const initialProducts = loadPersistedProducts();

const productsSlice = createSlice({
  name: "products",
  initialState: {
    all: initialProducts,
    filtered: initialProducts,
    currentProduct: null,
    isLoading: false,
    isDetailLoading: false,
    error: null,
    filters: {
      category: "all",
      sortBy: "featured",
      priceRange: null,
      minRating: null,
      search: "",
    },
    pagination: {
      currentPage: 1,
      perPage: PRODUCTS_PER_PAGE,
      total: initialProducts.length,
      totalPages: totalPages(initialProducts.length, PRODUCTS_PER_PAGE) || 1,
    },
    paginated: paginate(initialProducts, 1, PRODUCTS_PER_PAGE),
  },
  reducers: {
    setFilter: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.currentPage = 1;
      productsSlice.caseReducers._applyFilters(state);
    },
    resetFilters: (state) => {
      state.filters = { category: "all", sortBy: "featured", priceRange: null, minRating: null, search: "" };
      state.pagination.currentPage = 1;
      productsSlice.caseReducers._applyFilters(state);
    },
    setPage: (state, action) => {
      state.pagination.currentPage = action.payload;
      state.paginated = paginate(state.filtered, action.payload, state.pagination.perPage);
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    },
    // Internal helper - apply current filters and sort to all products
    _applyFilters: (state) => {
      const { category, sortBy, priceRange, minRating, search } = state.filters;
      let result = filterProducts(state.all, { category, priceRange, minRating, search });
      result = sortProducts(result, sortBy);
      state.filtered = result;
      state.pagination.total = result.length;
      state.pagination.totalPages = totalPages(result.length, state.pagination.perPage);
      state.paginated = paginate(result, state.pagination.currentPage, state.pagination.perPage);
    },
  },
  extraReducers: (builder) => {
    // ── Fetch All ──
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.all = action.payload;
        productsSlice.caseReducers._applyFilters(state);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    // ── Fetch By ID ──
    builder
      .addCase(fetchProductById.pending, (state) => {
        state.isDetailLoading = true;
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.isDetailLoading = false;
        state.currentProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.isDetailLoading = false;
        state.error = action.payload;
      });

    // ── Create ──
    builder.addCase(createProduct.fulfilled, (state, action) => {
      state.all.push(action.payload);
      productsSlice.caseReducers._applyFilters(state);
    });

    // ── Update ──
    builder.addCase(updateProduct.fulfilled, (state, action) => {
      const idx = state.all.findIndex((p) => p.id === action.payload.id);
      if (idx !== -1) state.all[idx] = { ...state.all[idx], ...action.payload };
      productsSlice.caseReducers._applyFilters(state);
    });

    // ── Delete ──
    builder.addCase(deleteProduct.fulfilled, (state, action) => {
      state.all = state.all.filter((p) => p.id !== action.payload);
      productsSlice.caseReducers._applyFilters(state);
    });
  },
});

export const { setFilter, resetFilters, setPage, clearCurrentProduct } = productsSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectAllProducts = (state) => state.products.all;
export const selectPaginatedProducts = (state) => state.products.paginated;
export const selectFilteredProducts = (state) => state.products.filtered;
export const selectCurrentProduct = (state) => state.products.currentProduct;
export const selectProductsLoading = (state) => state.products.isLoading;
export const selectProductDetailLoading = (state) => state.products.isDetailLoading;
export const selectProductsError = (state) => state.products.error;
export const selectFilters = (state) => state.products.filters;
export const selectPagination = (state) => state.products.pagination;
export const selectFeaturedProducts = (state) => state.products.all.filter((p) => p.isFeatured);
export const selectBestsellerProducts = (state) => state.products.all.filter((p) => p.isBestseller);
export const selectNewArrivals = (state) => state.products.all.filter((p) => p.isNewArrival);

export default productsSlice.reducer;
