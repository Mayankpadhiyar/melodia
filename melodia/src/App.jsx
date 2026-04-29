// ============================================================
// src/App.js
// Root application component with routing
// ============================================================

import React, { Suspense, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { useDispatch } from "react-redux";
import { restoreSession } from "./features/auth/slice";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";
import ErrorBoundary from "./components/ui/ErrorBoundary";
import PageLoader from "./components/ui/PageLoader";
import SplashScreen from "./components/ui/SplashScreen";

// ── Lazy-loaded Pages ──────────────────────────────────────
const HomePage = React.lazy(() => import("./features/products/pages/HomePage"));
const ProductListPage = React.lazy(() => import("./features/products/pages/ProductListPage"));
const ProductDetailPage = React.lazy(() => import("./features/products/pages/ProductDetailPage"));
const CartPage = React.lazy(() => import("./features/cart/pages/CartPage"));
const CheckoutPage = React.lazy(() => import("./features/orders/pages/CheckoutPage"));
const OrderConfirmationPage = React.lazy(() => import("./features/orders/pages/OrderConfirmationPage"));
const OrdersPage = React.lazy(() => import("./features/orders/pages/OrdersPage"));
const LoginPage = React.lazy(() => import("./features/auth/pages/LoginPage"));
const RegisterPage = React.lazy(() => import("./features/auth/pages/RegisterPage"));
const WishlistPage = React.lazy(() => import("./features/wishlist/WishlistPage"));
const AdminDashboard = React.lazy(() => import("./features/admin/pages/AdminDashboard"));
const AdminProducts = React.lazy(() => import("./features/admin/pages/AdminProducts"));
const NotFoundPage = React.lazy(() => import("./pages/NotFoundPage"));

// ─────────────────────────────────────────────────────────────────────────────

const App = () => {
  const dispatch = useDispatch();

  const [showSplash, setShowSplash] = React.useState(true);

  // Restore session on app load
  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="products" element={<ProductListPage />} />
            <Route path="products/:id" element={<ProductDetailPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="order-confirmation" element={<OrderConfirmationPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="wishlist" element={<WishlistPage />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<AdminRoute />}>
              <Route path="admin" element={<AdminDashboard />} />
              <Route path="admin/products" element={<AdminProducts />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
};

export default App;
