// ============================================================
// src/constants/index.js
// Central constants file for the entire application
// ============================================================

export const APP_NAME = "JustSoulfulStore";
export const TAX_RATE = 0.18; // 18%
export const FREE_SHIPPING_THRESHOLD = 99;
export const SHIPPING_COST = 9.99;
export const PRODUCTS_PER_PAGE = 12;

// Product Categories
export const CATEGORIES = [
  { id: "all", label: "All Instruments", icon: "🎵" },
  { id: "guitars", label: "Guitars", icon: "🎸" },
  { id: "pianos", label: "Pianos & Keys", icon: "🎹" },
  { id: "drums", label: "Drums & Percussion", icon: "🥁" },
  { id: "strings", label: "Strings", icon: "🎻" },
];

// Sort Options
export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest First" },
];

// Price Ranges
export const PRICE_RANGES = [
  { label: "Under ₹100", min: 0, max: 100 },
  { label: "₹100 – ₹500", min: 100, max: 500 },
  { label: "₹500 – ₹1,000", min: 500, max: 1000 },
  { label: "₹1,000 – ₹3,000", min: 1000, max: 3000 },
  { label: "Over ₹3,000", min: 3000, max: Infinity },
];

// Rating Filters
export const RATING_FILTERS = [
  { value: 4, label: "4★ & above" },
  { value: 3, label: "3★ & above" },
  { value: 2, label: "2★ & above" },
];

// Toast Config
export const TOAST_CONFIG = {
  duration: 3000,
  position: "bottom-right",
};

// Local Storage Keys
export const STORAGE_KEYS = {
  CART: "justsoulfulstore_cart",
  USER: "justsoulfulstore_user",
  TOKEN: "justsoulfulstore_token",
  WISHLIST: "justsoulfulstore_wishlist",
  THEME: "justsoulfulstore_theme",
  RECENTLY_VIEWED: "justsoulfulstore_recently_viewed",
  USERS: "justsoulfulstore_stored_users",
  ORDERS: "justsoulfulstore_orders",
};

// Order Status
export const ORDER_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
};

// Payment Methods
export const PAYMENT_METHODS = [
  { id: "card", label: "Credit / Debit Card", icon: "💳" },
  { id: "paypal", label: "PayPal", icon: "🅿️" },
  { id: "upi", label: "UPI / Net Banking", icon: "📱" },
];

// Admin roles
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
};

// Debounce delay
export const SEARCH_DEBOUNCE_MS = 400;

// Max recently viewed items
export const MAX_RECENTLY_VIEWED = 10;