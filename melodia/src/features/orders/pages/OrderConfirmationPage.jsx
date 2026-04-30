// ============================================================
// src/features/orders/pages/OrderConfirmationPage.jsx
// ============================================================

import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { selectCurrentOrder } from "../slice";
import { formatPrice } from "../../../utils";

const OrderConfirmationPage = () => {
  const navigate = useNavigate();
  const order = useSelector(selectCurrentOrder);

  useEffect(() => {
    if (!order) navigate("/", { replace: true });
  }, [order, navigate]);

  if (!order) return null;

  return (
    <>
      <Helmet><title>Order Confirmed – JustSoulfulStore</title></Helmet>
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg py-16 px-4">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center mb-12"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
              className="w-24 h-24 bg-green-100 dark:bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <span className="text-5xl">✓</span>
            </motion.div>
            <h1 className="font-display text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Order Confirmed!
            </h1>
            <p className="text-gray-500 text-lg mb-2">
              Thank you for your purchase. Your instruments are on their way!
            </p>
            <p className="text-brand-500 font-medium text-sm">
              Order #{order.id}
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="card p-8 mb-6"
          >
            {/* Order meta */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-8 pb-8 border-b border-gray-100 dark:border-dark-border">
              {[
                { label: "Order ID", value: order.id },
                { label: "Status", value: "✅ Confirmed" },
                { label: "Tracking", value: order.trackingNumber },
                { label: "Est. Delivery", value: order.estimatedDelivery },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-xs text-gray-400 mb-1">{item.label}</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Items */}
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Items Ordered</h3>
            <div className="space-y-3 mb-6">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover bg-gray-100" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{item.name}</p>
                    <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-2 text-sm border-t border-gray-100 dark:border-dark-border pt-4">
              <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatPrice(order.totals.subtotal)}</span></div>
              <div className="flex justify-between text-gray-500"><span>Shipping</span><span>{order.totals.shipping === 0 ? "FREE" : formatPrice(order.totals.shipping)}</span></div>
              <div className="flex justify-between text-gray-500"><span>Tax (18%)</span><span>{formatPrice(order.totals.tax)}</span></div>
              <div className="flex justify-between font-bold text-gray-900 dark:text-white text-base pt-2 border-t border-gray-100 dark:border-dark-border">
                <span>Total Paid</span><span>{formatPrice(order.totals.total)}</span>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="mt-6 pt-6 border-t border-gray-100 dark:border-dark-border">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Shipping to:</h4>
              <p className="text-sm text-gray-500">
                {order.address.fullName} · {order.address.street}, {order.address.city}, {order.address.state} {order.address.zip}
              </p>
            </div>
          </motion.div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/orders" className="btn-secondary px-8 py-3 rounded-xl">View My Orders</Link>
            <Link to="/products" className="btn-primary px-8 py-3 rounded-xl">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderConfirmationPage;

// ============================================================
// src/features/orders/pages/OrdersPage.jsx
// ============================================================
