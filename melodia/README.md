# 🎵 JustSoulfulStore – Premium Musical Instruments E-Commerce

A production-grade, full-featured e-commerce frontend built with React 18, Redux Toolkit, Tailwind CSS, and Framer Motion. Designed for selling musical instruments with a dark, luxury aesthetic.

---

## ✨ Features

### Core
- 🛒 **Full Cart System** – Add, remove, quantity control, stock validation, localStorage persistence, free shipping progress bar
- 🔐 **Authentication** – Register, login, logout, session restore from localStorage, token expiry check
- 🛡️ **Protected Routes** – Auth guard and Admin-only route guard
- 🔍 **Smart Search** – Debounced search across name, brand, tags, category
- 🎛️ **Advanced Filters** – Category, price range, minimum rating, sort (6 options)
- 📄 **Pagination** – Smart page number ellipsis, smooth scroll to top
- 💳 **3-Step Checkout** – Address → Payment → Review, with full form validation
- 📦 **Order System** – Place orders, order confirmation page, order history
- ❤️ **Wishlist** – Toggle with localStorage persistence, move to cart
- 🌙 **Dark Mode** – System-wide toggle, persisted to localStorage
- 🕐 **Recently Viewed** – Tracks last 10 viewed products
- ⚙️ **Admin Panel** – Full product CRUD (create, read, update, delete) with modal forms

### UI/UX
- 🎨 Luxury dark aesthetic with Playfair Display + DM Sans typography
- ✨ Framer Motion animations: page transitions, skeleton loaders, card stagger, floating stats
- 📱 Mobile-first responsive with slide-out cart drawer, mobile nav, filter drawer
- 🦴 Skeleton loading states on all data-driven views
- 🍞 Toast notifications for all user actions (react-hot-toast)
- 🌐 React Helmet for SEO meta tags per page
- ⚠️ Global Error Boundary with friendly fallback UI

### Performance
- ⚡ Vite build toolchain (3x faster than CRA)
- 🔀 Code splitting with React.lazy + Suspense on all pages
- 📦 Automatic chunk splitting: vendor, redux, motion bundles
- 🧠 useMemo / useCallback / memo used throughout
- 🔎 Debounced search (400ms)

---

## 🗂️ Project Structure

```
src/
├── app/
│   └── store.js                    # Redux store (6 slices)
├── features/
│   ├── auth/
│   │   ├── slice.js                # Auth state, loginUser, registerUser, restoreSession
│   │   └── pages/
│   │       ├── LoginPage.jsx
│   │       └── RegisterPage.jsx
│   ├── products/
│   │   ├── slice.js                # Products, filters, sort, pagination
│   │   ├── components/
│   │   │   ├── ProductCard.jsx     # Memo'd product card with add-to-cart + wishlist
│   │   │   └── ProductFilters.jsx  # Sidebar filter panel
│   │   └── pages/
│   │       ├── HomePage.jsx        # Hero, categories, featured, new arrivals, CTA
│   │       ├── ProductListPage.jsx # Grid + filters + search + pagination
│   │       └── ProductDetailPage.jsx # Images, tabs, reviews, add to cart
│   ├── cart/
│   │   ├── slice.js                # Cart CRUD, stock validation, totals, persist
│   │   ├── components/
│   │   │   └── CartDrawer.jsx      # Slide-in cart sidebar
│   │   └── pages/
│   │       └── CartPage.jsx        # Full cart page
│   ├── orders/
│   │   ├── slice.js                # Order placement, history
│   │   └── pages/
│   │       ├── CheckoutPage.jsx    # 3-step checkout with validation
│   │       ├── OrderConfirmationPage.jsx
│   │       └── OrdersPage.jsx
│   ├── wishlist/
│   │   ├── slice.js                # Toggle wishlist, persist
│   │   └── WishlistPage.jsx
│   ├── ui/
│   │   └── slice.js                # Dark mode, mobile menu
│   └── admin/
│       └── pages/
│           ├── AdminDashboard.jsx  # Stats, recent orders, stock alerts
│           └── AdminProducts.jsx   # Full CRUD with modal form + delete confirm
├── components/
│   ├── layout/
│   │   ├── Layout.jsx              # App shell
│   │   ├── Navbar.jsx              # Sticky nav with search, cart, user menu, dark mode
│   │   └── Footer.jsx
│   └── ui/
│       ├── index.jsx               # Skeleton, StarRating, Badge, EmptyState, Spinner
│       ├── ErrorBoundary.jsx       # Class-based global error catcher
│       └── PageLoader.jsx          # Full-screen spinner
├── routes/
│   ├── ProtectedRoute.jsx          # Redirect if not authenticated
│   └── AdminRoute.jsx              # Redirect if not admin
├── hooks/
│   └── index.js                    # useDebounce, useRequireAuth, useOnClickOutside,
│                                   #   useScrollLock, useIntersectionObserver,
│                                   #   useLocalStorage, useWindowSize, useMediaQuery
├── utils/
│   └── index.js                    # formatPrice, calculateCartTotals, sortProducts,
│                                   #   filterProducts, paginate, validators, debounce,
│                                   #   storage, formatDate, addToRecentlyViewed
├── constants/
│   ├── index.js                    # App constants (categories, sort options, storage keys…)
│   └── mockData.js                 # 16 realistic products, mock users, mock reviews
├── pages/
│   └── NotFoundPage.jsx
└── App.jsx                         # Router config with lazy-loaded pages
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ (tested on Node 20 & 22)
- npm 9+

### Install & Run

```bash
# 1. Clone or unzip
cd melodia

# 2. Install dependencies
npm install

# 3. Copy environment file
cp .env.example .env

# 4. Start dev server
npm run dev
# → http://localhost:3000

# 5. Build for production
npm run build

# 6. Preview production build
npm run preview
```

---

## 🔑 Demo Credentials

| Role  | Email                     | Password     |
|-------|---------------------------|--------------|
| User  | `marcus@example.com`      | `password123`|
| Admin | `admin@melodia.com`       | `admin123`   |

---

## 🌍 Environment Variables

```env
REACT_APP_NAME=JustSoulfulStore Music Store
REACT_APP_VERSION=1.0.0
REACT_APP_API_BASE_URL=http://localhost:5000/api
REACT_APP_TAX_RATE=8
REACT_APP_PRODUCTS_PER_PAGE=12
```

---

## 🔌 Connecting a Real Backend

The app uses mock data from `src/constants/mockData.js`. To connect a real backend:

1. Install Axios (already in dependencies)
2. Create `src/services/api.js`:
```js
import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("melodia_token");
  if (token) config.headers.Authorization = `Bearer ${JSON.parse(token)}`;
  return config;
});

export default api;
```

3. Replace `createAsyncThunk` bodies in each slice to call `api.get/post/put/delete`

---

## 🎨 Design System

| Token          | Value                            |
|----------------|----------------------------------|
| Primary color  | `#f0740d` (brand-500)            |
| Dark bg        | `#0d0d0d`                        |
| Dark surface   | `#1a1a1a`                        |
| Display font   | Playfair Display (serif)         |
| Body font      | DM Sans (sans-serif)             |
| Mono font      | JetBrains Mono                   |

---

## 🧱 Tech Stack

| Layer       | Technology                               |
|-------------|------------------------------------------|
| Framework   | React 18 + React Router v6               |
| State       | Redux Toolkit + React-Redux              |
| Styling     | Tailwind CSS v3                          |
| Animation   | Framer Motion v11                        |
| Build       | Vite 6                                   |
| Toasts      | react-hot-toast                          |
| SEO         | react-helmet-async                       |
| HTTP        | Axios (ready to wire up)                 |

---

## 📜 License

MIT — free to use, modify, and distribute.
