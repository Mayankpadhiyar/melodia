// ============================================================
// src/utils/index.js
// Shared utility functions across the application
// ============================================================

import { STORAGE_KEYS, TAX_RATE, SHIPPING_COST, FREE_SHIPPING_THRESHOLD } from "../constants";

// ─── LocalStorage Helpers ────────────────────────────────────────────────────

export const storage = {
  get: (key, fallback = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  },
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error("localStorage error:", e);
    }
  },
  remove: (key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // silent
    }
  },
};

// ─── Price Formatters ─────────────────────────────────────────────────────────

/**
 * Format a number as USD currency
 */
export const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);

/**
 * Calculate cart totals
 */
export const calculateCartTotals = (items) => {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const tax = subtotal * TAX_RATE;
  const total = subtotal + shipping + tax;

  return {
    subtotal: Math.round(subtotal),
    shipping: Math.round(shipping),
    tax: Math.round(tax),
    total: Math.round(total),
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
  };
};

// ─── Text Helpers ─────────────────────────────────────────────────────────────

export const truncate = (str, max = 80) =>
  str && str.length > max ? str.slice(0, max) + "…" : str;

export const capitalize = (str) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1) : "";

export const slugify = (str) =>
  str
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "");

// ─── Sorting / Filtering ──────────────────────────────────────────────────────

/**
 * Sort products array by given sort option
 */
export const sortProducts = (products, sortBy) => {
  const sorted = [...products];
  switch (sortBy) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "rating":
      return sorted.sort((a, b) => b.rating - a.rating);
    case "newest":
      return sorted.sort((a, b) =>
        b.isNewArrival === a.isNewArrival ? 0 : b.isNewArrival ? 1 : -1
      );
    case "name-asc":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case "featured":
    default:
      return sorted.sort((a, b) =>
        b.isFeatured === a.isFeatured ? 0 : b.isFeatured ? 1 : -1
      );
  }
};

/**
 * Filter products by category, price range, and search query
 */
export const filterProducts = (products, { category, priceRange, minRating, search }) => {
  return products.filter((p) => {
    if (category && category !== "all" && p.category !== category) return false;
    if (priceRange) {
      const { min, max } = priceRange;
      if (p.price < min || (max !== Infinity && p.price > max)) return false;
    }
    if (minRating && p.rating < minRating) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.tags.some((t) => t.includes(q)) ||
        p.category.includes(q)
      );
    }
    return true;
  });
};

// ─── Pagination ───────────────────────────────────────────────────────────────

export const paginate = (items, page, perPage) => {
  const start = (page - 1) * perPage;
  return items.slice(start, start + perPage);
};

export const totalPages = (total, perPage) => Math.ceil(total / perPage);

// ─── Validation ───────────────────────────────────────────────────────────────

export const validators = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  password: (v) => v && v.length >= 6,
  required: (v) => v && v.trim().length > 0,
  phone: (v) => /^\+?[\d\s\-()]{7,15}$/.test(v),
  zip: (v) => /^\d{4,10}$/.test(v),
  cardNumber: (v) => /^\d{16}$/.test(v.replace(/\s/g, "")),
  cvv: (v) => /^\d{3,4}$/.test(v),
  expiry: (v) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(v),
};

// ─── ID Generator ─────────────────────────────────────────────────────────────

export const generateId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

// ─── Date Helpers ─────────────────────────────────────────────────────────────

export const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const getEstimatedDelivery = (days = 5) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
};

// ─── Recently Viewed ──────────────────────────────────────────────────────────

export const addToRecentlyViewed = (product, max = 10) => {
  const existing = storage.get(STORAGE_KEYS.RECENTLY_VIEWED, []);
  const filtered = existing.filter((p) => p.id !== product.id);
  const updated = [{ id: product.id, name: product.name, price: product.price, images: product.images, rating: product.rating, category: product.category }, ...filtered].slice(0, max);
  storage.set(STORAGE_KEYS.RECENTLY_VIEWED, updated);
  return updated;
};

// ─── Debounce ─────────────────────────────────────────────────────────────────

export const debounce = (fn, delay) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

// ─── Stars Rating ─────────────────────────────────────────────────────────────

export const getStarArray = (rating) => {
  return Array.from({ length: 5 }, (_, i) => {
    if (i < Math.floor(rating)) return "full";
    if (i < rating) return "half";
    return "empty";
  });
};
