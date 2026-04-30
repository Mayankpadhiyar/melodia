// ============================================================
// src/features/cart/pages/CartPage.jsx
// ============================================================

import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import {
  selectCartItems, selectCartTotals,
  removeFromCart, incrementQuantity, decrementQuantity, clearCart,
} from "../slice";
import { selectIsAuthenticated } from "../../auth/slice";
import { formatPrice } from "../../../utils";
import { EmptyState } from "../../../components/ui/index";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from "../../../constants";

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const handleCheckout = () => {
    if (!isAuthenticated) navigate("/login", { state: { from: { pathname: "/checkout" } } });
    else navigate("/checkout");
  };

  return (
    <>
      <Helmet><title>Cart – JustSoulfulStore</title></Helmet>
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="section-title mb-8">Shopping Cart</h1>

          {items.length === 0 ? (
            <EmptyState
              icon="🛒"
              title="Your cart is empty"
              description="Browse our collection and add instruments you love."
              action={<Link to="/products" className="btn-primary">Continue Shopping</Link>}
            />
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Items */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-sm text-gray-500">{totals.itemCount} item{totals.itemCount !== 1 ? "s" : ""}</p>
                  <button onClick={() => dispatch(clearCart())} className="text-sm text-red-400 hover:text-red-500">
                    Clear cart
                  </button>
                </div>
                <AnimatePresence>
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      className="card p-5 flex gap-5"
                    >
                      <Link to={`/products/${item.id}`}>
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-24 h-24 object-cover rounded-xl bg-gray-50 dark:bg-dark-border"
                          onError={(e) => { e.target.src = "https://via.placeholder.com/96x96/1a1a1a/f0740d?text=🎵"; }}
                        />
                      </Link>
                      <div className="flex-1">
                        <Link to={`/products/${item.id}`} className="font-medium text-gray-900 dark:text-white hover:text-brand-500 transition-colors">
                          {item.name}
                        </Link>
                        <p className="text-sm text-gray-400 mt-0.5">{item.brand} · {item.category}</p>
                        <div className="flex items-center justify-between mt-4 flex-wrap gap-3">
                          <div className="flex items-center border border-gray-200 dark:border-dark-border rounded-xl overflow-hidden">
                            <button onClick={() => dispatch(decrementQuantity(item.id))} className="px-3 py-2 hover:bg-gray-50 dark:hover:bg-dark-border text-gray-600 dark:text-gray-400">−</button>
                            <span className="px-4 py-2 font-medium text-gray-900 dark:text-white">{item.quantity}</span>
                            <button
                              onClick={() => dispatch(incrementQuantity(item.id))}
                              disabled={item.quantity >= item.stock}
                              className="px-3 py-2 hover:bg-gray-50 dark:hover:bg-dark-border disabled:opacity-30"
                            >+</button>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                              {formatPrice(item.price * item.quantity)}
                            </span>
                            <button
                              onClick={() => dispatch(removeFromCart(item.id))}
                              className="text-gray-300 hover:text-red-400 transition-colors"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Summary */}
              <div>
                <div className="card p-6 sticky top-24 space-y-4">
                  <h2 className="font-display text-xl font-semibold text-gray-900 dark:text-white">Order Summary</h2>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Subtotal ({totals.itemCount} items)</span>
                      <span>{formatPrice(totals.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Shipping</span>
                      <span className={totals.shipping === 0 ? "text-green-500 font-medium" : ""}>
                        {totals.shipping === 0 ? "FREE" : formatPrice(totals.shipping)}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Tax (18%)</span>
                      <span>{formatPrice(totals.tax)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-gray-900 dark:text-white text-base pt-3 border-t border-gray-100 dark:border-dark-border">
                      <span>Total</span>
                      <span>{formatPrice(totals.total)}</span>
                    </div>
                  </div>
                  {totals.shipping > 0 && (
                    <p className="text-xs text-gray-400">
                      Add {formatPrice(FREE_SHIPPING_THRESHOLD - totals.subtotal)} more for free shipping
                    </p>
                  )}
                  <button onClick={handleCheckout} className="btn-primary w-full py-4 rounded-xl text-base">
                    Proceed to Checkout
                  </button>
                  <Link to="/products" className="block text-center text-sm text-gray-500 hover:text-brand-500 transition-colors">
                    ← Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CartPage;
