// ============================================================
// src/features/admin/pages/AdminDashboard.jsx
// ============================================================

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { selectAllProducts } from "../../products/slice";
import { selectOrders } from "../../orders/slice";
import { formatPrice } from "../../../utils";

const AdminDashboard = () => {
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const products = useSelector(selectAllProducts);
  const orders = useSelector(selectOrders);

  const totalRevenue = orders.reduce((sum, o) => sum + o.totals.total, 0);
  const lowStock = products.filter((p) => p.stock <= 5);
  const outOfStock = products.filter((p) => p.stock === 0);

  const stats = [
    { label: "Total Products", value: products.length, icon: "🎸", color: "brand" },
    { label: "Total Orders", value: orders.length, icon: "📦", color: "blue" },
    { label: "Revenue", value: formatPrice(totalRevenue), icon: "💰", color: "green" },
    { label: "Low Stock Items", value: lowStock.length, icon: "⚠️", color: "yellow" },
  ];

  return (
    <>
      <Helmet><title>Admin Dashboard – JustSoulfulStore</title></Helmet>
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="section-title">Admin Dashboard</h1>
              <p className="text-gray-500 mt-1">JustSoulfulStore store management</p>
            </div>
            <Link to="/admin/products" className="btn-primary px-6 py-3 rounded-xl">
              Manage Products
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="card p-6"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                  </div>
                  <span className="text-3xl">{stat.icon}</span>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Recent Orders */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-lg font-semibold text-gray-900 dark:text-white">Recent Orders</h2>
              </div>
              {orders.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-8">No orders yet</p>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 5).map((order) => (
                    <div key={order.id} className="border-b border-gray-100 dark:border-dark-border last:border-0">
                      <div 
                        onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}
                        className="flex items-center justify-between py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-surface/50 rounded-lg px-2 -mx-2 transition-colors"
                      >
                        <div>
                          <p className="text-sm font-mono font-medium text-brand-500">{order.id}</p>
                          <p className="text-xs text-gray-400">{order.items.length} item(s)</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-gray-900 dark:text-white">{formatPrice(order.totals.total)}</p>
                          <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 rounded-full">
                            {order.status}
                          </span>
                        </div>
                      </div>
                      
                      <AnimatePresence>
                        {expandedOrderId === order.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="py-4 px-3 bg-gray-50/50 dark:bg-dark-surface/50 rounded-xl mb-3 mt-1 grid gap-6 md:grid-cols-2">
                              {/* Left Column: Items */}
                              <div>
                                <h4 className="text-xs font-semibold text-gray-900 dark:text-white mb-3 tracking-wider uppercase">Order Items</h4>
                                <div className="space-y-3">
                                  {order.items.map(item => (
                                    <div key={item.id} className="flex items-center gap-3">
                                      <img 
                                        src={item.image} 
                                        alt={item.name} 
                                        className="w-10 h-10 rounded object-cover bg-gray-100"
                                        onError={(e) => { e.target.src = "https://via.placeholder.com/40/1a1a1a/f0740d?text=🎵"; }}
                                      />
                                      <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate">{item.name}</p>
                                        <p className="text-[10px] text-gray-400">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                                      </div>
                                      <p className="text-xs font-medium text-gray-900 dark:text-white">
                                        {formatPrice(item.price * item.quantity)}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Right Column: Details */}
                              <div className="space-y-4">
                                <div>
                                  <h4 className="text-xs font-semibold text-gray-900 dark:text-white mb-2 tracking-wider uppercase">Order Summary</h4>
                                  <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                                    <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(order.totals.subtotal)}</span></div>
                                    <div className="flex justify-between"><span>Shipping</span><span>{order.totals.shipping === 0 ? "FREE" : formatPrice(order.totals.shipping)}</span></div>
                                    <div className="flex justify-between"><span>Tax (18%)</span><span>{formatPrice(order.totals.tax)}</span></div>
                                    <div className="flex justify-between font-bold text-gray-900 dark:text-white pt-1">
                                      <span>Total</span><span>{formatPrice(order.totals.total)}</span>
                                    </div>
                                  </div>
                                </div>

                                <div>
                                  <h4 className="text-xs font-semibold text-gray-900 dark:text-white mb-2 tracking-wider uppercase">Shipping Information</h4>
                                  <div className="text-xs text-gray-600 dark:text-gray-400">
                                    <p>{order.address?.firstName} {order.address?.lastName}</p>
                                    <p>{order.address?.street}</p>
                                    <p>{order.address?.city}, {order.address?.state} {order.address?.zip}</p>
                                    <p className="mt-1">📧 {order.address?.email}</p>
                                    {order.address?.phone && <p>📞 {order.address?.phone}</p>}
                                  </div>
                                </div>

                                <div>
                                  <h4 className="text-xs font-semibold text-gray-900 dark:text-white mb-2 tracking-wider uppercase">Payment & Tracking</h4>
                                  <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                                    <p>Method: <span className="font-medium text-gray-900 dark:text-white uppercase">{order.paymentMethod}</span></p>
                                    <p>Tracking: <span className="font-mono text-brand-500">{order.trackingNumber}</span></p>
                                    <p>Date: {new Date(order.placedAt).toLocaleDateString()}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Low Stock Alert */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-lg font-semibold text-gray-900 dark:text-white">Stock Alerts</h2>
                <Link to="/admin/products" className="text-xs text-brand-500 hover:text-brand-600">Manage →</Link>
              </div>
              {lowStock.length === 0 ? (
                <p className="text-green-500 text-sm text-center py-8">✓ All products have sufficient stock</p>
              ) : (
                <div className="space-y-3">
                  {lowStock.map((p) => (
                    <div key={p.id} className="flex items-center gap-3 py-2 border-b border-gray-100 dark:border-dark-border last:border-0">
                      <img src={p.images?.[0]} alt={p.name}
                        className="w-10 h-10 rounded-lg object-cover bg-gray-100"
                        onError={(e) => { e.target.src = "https://via.placeholder.com/40x40/1a1a1a/f0740d?text=🎵"; }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.brand}</p>
                      </div>
                      <span className={`text-xs font-bold px-2 py-1 rounded-lg ${p.stock === 0
                          ? "bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400"
                          : "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400"
                        }`}>
                        {p.stock === 0 ? "Out of Stock" : `${p.stock} left`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 card p-6">
            <h2 className="font-display text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
            <div className="flex flex-wrap gap-3">
              <Link to="/admin/products" className="btn-primary px-5 py-2.5 text-sm rounded-xl">
                ➕ Add New Product
              </Link>
              <Link to="/products" className="btn-secondary px-5 py-2.5 text-sm">
                👁️ View Store
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
