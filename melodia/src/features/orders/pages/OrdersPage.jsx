// src/features/orders/pages/OrdersPage.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Helmet } from "react-helmet-async";
import { selectOrders } from "../slice";
import { formatPrice, formatDate } from "../../../utils";
import { EmptyState, Badge } from "../../../components/ui/index";

const statusVariant = { confirmed: "success", pending: "warning", shipped: "brand", delivered: "success", cancelled: "danger" };

const OrdersPage = () => {
  const orders = useSelector(selectOrders);

  return (
    <>
      <Helmet><title>My Orders – JustSoulfulStore</title></Helmet>
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="section-title mb-8">My Orders</h1>
          {orders.length === 0 ? (
            <EmptyState
              icon="📦"
              title="No orders yet"
              description="Once you place an order, it will appear here."
              action={<Link to="/products" className="btn-primary">Start Shopping</Link>}
            />
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <div>
                      <p className="font-mono text-sm text-brand-500 font-medium">{order.id}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Placed {formatDate(order.placedAt)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={statusVariant[order.status] || "default"}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </Badge>
                      <span className="font-bold text-gray-900 dark:text-white">{formatPrice(order.totals.total)}</span>
                    </div>
                  </div>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex-shrink-0 flex items-center gap-2 bg-gray-50 dark:bg-dark-surface rounded-xl p-2 pr-4">
                        <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                        <div>
                          <p className="text-xs font-medium text-gray-800 dark:text-gray-200 max-w-[140px] truncate">{item.name}</p>
                          <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-dark-border">
                    <p className="text-xs text-gray-400">Tracking: <span className="font-mono text-gray-600 dark:text-gray-400">{order.trackingNumber}</span></p>
                    <p className="text-xs text-gray-400">Est. delivery: {order.estimatedDelivery}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default OrdersPage;
