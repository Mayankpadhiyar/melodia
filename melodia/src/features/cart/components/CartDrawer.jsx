// ============================================================
// src/features/cart/components/CartDrawer.jsx
// ============================================================

import React, { useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  selectCartItems, selectCartTotals, selectCartIsOpen,
  closeCart, removeFromCart, incrementQuantity, decrementQuantity,
} from "../slice";
import { selectIsAuthenticated } from "../../auth/slice";
import { formatPrice } from "../../../utils";
import { EmptyState } from "../../../components/ui/index";
import { useScrollLock } from "../../../hooks";
import { FREE_SHIPPING_THRESHOLD } from "../../../constants";

const CartDrawer = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isOpen = useSelector(selectCartIsOpen);
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  useScrollLock(isOpen);

  const handleCheckout = useCallback(() => {
    dispatch(closeCart());
    setTimeout(() => {
      if (!isAuthenticated) {
        navigate("/login", { state: { from: { pathname: "/checkout" } } });
      } else {
        navigate("/checkout");
      }
    }, 10);
  }, [dispatch, isAuthenticated, navigate]);

  const shippingRemaining = FREE_SHIPPING_THRESHOLD - totals.subtotal;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cart-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => dispatch(closeCart())}
          className="fixed inset-0 bg-black/60 z-[100] backdrop-blur-sm"
        />
      )}
      {isOpen && (
        <motion.div
          key="cart-drawer"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-dark-surface z-[101] flex flex-col shadow-2xl"
        >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-dark-border">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-xl font-semibold text-gray-900 dark:text-white">Your Cart</h2>
                {items.length > 0 && (
                  <span className="w-6 h-6 bg-brand-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                    {totals.itemCount}
                  </span>
                )}
              </div>
              <button
                onClick={() => dispatch(closeCart())}
                className="btn-ghost p-2 rounded-xl transition-colors hover:bg-gray-100 dark:hover:bg-dark-border"
                aria-label="Close cart"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Free shipping progress */}
            {items.length > 0 && shippingRemaining > 0 && (
              <div className="px-6 py-3 bg-brand-50 dark:bg-brand-500/10">
                <p className="text-xs text-brand-600 dark:text-brand-400 mb-1.5">
                  Add <strong>{formatPrice(shippingRemaining)}</strong> more for free shipping!
                </p>
                <div className="h-1.5 bg-brand-100 dark:bg-brand-500/20 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-brand-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
                  />
                </div>
              </div>
            )}
            {items.length > 0 && shippingRemaining <= 0 && (
              <div className="px-6 py-3 bg-green-50 dark:bg-green-500/10">
                <p className="text-xs text-green-600 dark:text-green-400 font-medium">🎉 You qualify for free shipping!</p>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {items.length === 0 ? (
                <EmptyState
                  icon="🛒"
                  title="Your cart is empty"
                  description="Discover instruments that inspire you."
                  action={
                    <button 
                      onClick={() => {
                        dispatch(closeCart());
                        setTimeout(() => navigate("/products"), 10);
                      }} 
                      className="btn-primary"
                    >
                      Shop Now
                    </button>
                  }
                />
              ) : (
                items.map((item) => (
                  <CartItem
                    key={item.id}
                    item={item}
                    onRemove={() => dispatch(removeFromCart(item.id))}
                    onIncrement={() => dispatch(incrementQuantity(item.id))}
                    onDecrement={() => dispatch(decrementQuantity(item.id))}
                  />
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-gray-100 dark:border-dark-border px-6 py-5 space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Subtotal</span>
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
                  <div className="flex justify-between font-bold text-gray-900 dark:text-white text-base pt-2 border-t border-gray-100 dark:border-dark-border">
                    <span>Total</span>
                    <span>{formatPrice(totals.total)}</span>
                  </div>
                </div>
                <button onClick={handleCheckout} className="btn-primary w-full py-4 text-base rounded-xl">
                  Checkout → {formatPrice(totals.total)}
                </button>
                <button
                  onClick={() => {
                    dispatch(closeCart());
                    setTimeout(() => {
                      navigate("/cart");
                    }, 10);
                  }}
                  className="w-full text-center text-sm text-gray-500 hover:text-brand-500 transition-colors font-medium py-2"
                >
                  View full cart
                </button>
              </div>
            )}
          </motion.div>
      )}
    </AnimatePresence>
  );
};

const CartItem = ({ item, onRemove, onIncrement, onDecrement }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  return (
  <motion.div
    layout
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: 20 }}
    className="flex gap-3"
  >
    <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-50 dark:bg-dark-border flex-shrink-0">
      <img
        src={item.image}
        alt={item.name}
        className="w-full h-full object-cover"
        onError={(e) => { e.target.src = "https://via.placeholder.com/80x80/1a1a1a/f0740d?text=🎵"; }}
      />
    </div>
    <div className="flex-1 min-w-0">
      <button 
        onClick={() => {
          dispatch(closeCart());
          setTimeout(() => navigate(`/products/${item.id}`), 10);
        }}
        className="text-sm font-medium text-gray-900 dark:text-white hover:text-brand-500 line-clamp-2 block text-left w-full"
      >
        {item.name}
      </button>
      <p className="text-xs text-gray-400 mt-0.5">{item.brand}</p>
      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center border border-gray-200 dark:border-dark-border rounded-lg overflow-hidden text-sm">
          <button onClick={onDecrement} className="px-2.5 py-1 hover:bg-gray-50 dark:hover:bg-dark-border text-gray-600 dark:text-gray-400">−</button>
          <span className="px-2.5 py-1 font-medium text-gray-900 dark:text-white">{item.quantity}</span>
          <button
            onClick={onIncrement}
            disabled={item.quantity >= item.stock}
            className="px-2.5 py-1 hover:bg-gray-50 dark:hover:bg-dark-border text-gray-600 dark:text-gray-400 disabled:opacity-30"
          >+</button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gray-900 dark:text-white">
            {formatPrice(item.price * item.quantity)}
          </span>
          <button onClick={onRemove} className="text-gray-300 hover:text-red-400 transition-colors p-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </motion.div>
  );
};

export default CartDrawer;
