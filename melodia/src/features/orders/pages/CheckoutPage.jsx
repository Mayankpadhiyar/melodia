// ============================================================
// src/features/orders/pages/CheckoutPage.jsx
// ============================================================

import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { placeOrder, selectOrderPlacing, selectOrderError } from "../slice";
import { selectCartItems, selectCartTotals, clearCart } from "../../cart/slice";
import { formatPrice, validators, getEstimatedDelivery } from "../../../utils";
import { PAYMENT_METHODS } from "../../../constants";
import { Spinner } from "../../../components/ui/index";

const STEPS = ["Address", "Payment", "Review"];

const CheckoutPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const isPlacing = useSelector(selectOrderPlacing);

  const [step, setStep] = useState(0);
  const [address, setAddress] = useState({
    fullName: "", street: "", city: "", state: "", zip: "", country: "US", phone: "",
  });
  const [payment, setPayment] = useState({ method: "card", cardNumber: "", expiry: "", cvv: "", nameOnCard: "" });
  const [addrErrors, setAddrErrors] = useState({});
  const [payErrors, setPayErrors] = useState({});

  const validateAddress = () => {
    const errs = {};
    if (!validators.required(address.fullName)) errs.fullName = "Required";
    if (!validators.required(address.street)) errs.street = "Required";
    if (!validators.required(address.city)) errs.city = "Required";
    if (!validators.required(address.state)) errs.state = "Required";
    if (!validators.zip(address.zip)) errs.zip = "Enter a valid zip/postal code";
    if (!validators.phone(address.phone)) errs.phone = "Enter a valid phone number";
    setAddrErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validatePayment = () => {
    if (payment.method !== "card") return true;
    const errs = {};
    if (!validators.required(payment.nameOnCard)) errs.nameOnCard = "Required";
    if (!validators.cardNumber(payment.cardNumber)) errs.cardNumber = "Enter a valid 16-digit card number";
    if (!validators.expiry(payment.expiry)) errs.expiry = "Format: MM/YY";
    if (!validators.cvv(payment.cvv)) errs.cvv = "3-4 digit CVV";
    setPayErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNextStep = () => {
    if (step === 0 && !validateAddress()) return;
    if (step === 1 && !validatePayment()) return;
    setStep((s) => s + 1);
  };

  const handlePlaceOrder = async () => {
    const result = await dispatch(placeOrder({
      items,
      totals,
      address,
      paymentMethod: payment.method,
    }));
    if (placeOrder.fulfilled.match(result)) {
      dispatch(clearCart());
      navigate("/order-confirmation");
    } else {
      toast.error(result.payload || "Order failed. Please try again.");
    }
  };

  return (
    <>
      <Helmet><title>Checkout – JustSoulfulStore</title></Helmet>
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="section-title mb-8">Checkout</h1>

          {/* Step Indicators */}
          <div className="flex items-center gap-0 mb-10">
            {STEPS.map((s, i) => (
              <React.Fragment key={s}>
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${i <= step ? "bg-brand-500 text-white" : "bg-gray-200 dark:bg-dark-border text-gray-500"
                    }`}>
                    {i < step ? "✓" : i + 1}
                  </div>
                  <span className={`text-sm font-medium hidden sm:block ${i === step ? "text-gray-900 dark:text-white" : "text-gray-400"}`}>{s}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-3 ${i < step ? "bg-brand-500" : "bg-gray-200 dark:bg-dark-border"}`} />
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="card p-6">
                {/* Step 0: Address */}
                {step === 0 && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <h2 className="font-display text-xl font-semibold text-gray-900 dark:text-white mb-6">Delivery Address</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label="Full Name" value={address.fullName} error={addrErrors.fullName}
                        onChange={(v) => setAddress({ ...address, fullName: v })} placeholder="John Doe" colSpan />
                      <FormField label="Street Address" value={address.street} error={addrErrors.street}
                        onChange={(v) => setAddress({ ...address, street: v })} placeholder="123 Music Lane" colSpan />
                      <FormField label="City" value={address.city} error={addrErrors.city}
                        onChange={(v) => setAddress({ ...address, city: v })} placeholder="Nashville" />
                      <FormField label="State / Province" value={address.state} error={addrErrors.state}
                        onChange={(v) => setAddress({ ...address, state: v })} placeholder="TN" />
                      <FormField label="ZIP / Postal Code" value={address.zip} error={addrErrors.zip}
                        onChange={(v) => setAddress({ ...address, zip: v })} placeholder="37201" />
                      <FormField label="Phone" value={address.phone} error={addrErrors.phone}
                        onChange={(v) => setAddress({ ...address, phone: v })} placeholder="+1 615 555 0192" />
                    </div>
                  </motion.div>
                )}

                {/* Step 1: Payment */}
                {step === 1 && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <h2 className="font-display text-xl font-semibold text-gray-900 dark:text-white mb-6">Payment Method</h2>
                    <div className="space-y-3 mb-6">
                      {PAYMENT_METHODS.map((m) => (
                        <label key={m.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${payment.method === m.id
                            ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                            : "border-gray-200 dark:border-dark-border hover:border-gray-300"
                          }`}>
                          <input type="radio" name="paymentMethod" value={m.id} checked={payment.method === m.id}
                            onChange={(e) => setPayment({ ...payment, method: e.target.value })} className="accent-brand-500" />
                          <span className="text-xl">{m.icon}</span>
                          <span className="font-medium text-gray-900 dark:text-white">{m.label}</span>
                        </label>
                      ))}
                    </div>
                    {payment.method === "card" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label="Name on Card" value={payment.nameOnCard} error={payErrors.nameOnCard}
                          onChange={(v) => setPayment({ ...payment, nameOnCard: v })} placeholder="John Doe" colSpan />
                        <FormField label="Card Number" value={payment.cardNumber} error={payErrors.cardNumber}
                          onChange={(v) => setPayment({ ...payment, cardNumber: v.replace(/\D/g, "").slice(0, 16) })}
                          placeholder="1234 5678 9012 3456" colSpan />
                        <FormField label="Expiry (MM/YY)" value={payment.expiry} error={payErrors.expiry}
                          onChange={(v) => setPayment({ ...payment, expiry: v })} placeholder="12/26" />
                        <FormField label="CVV" value={payment.cvv} error={payErrors.cvv}
                          onChange={(v) => setPayment({ ...payment, cvv: v.replace(/\D/g, "").slice(0, 4) })} placeholder="123" />
                      </div>
                    )}
                  </motion.div>
                )}

                {/* Step 2: Review */}
                {step === 2 && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <h2 className="font-display text-xl font-semibold text-gray-900 dark:text-white mb-6">Review Order</h2>
                    <div className="space-y-3 mb-6">
                      {items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3 py-2 border-b border-gray-100 dark:border-dark-border">
                          <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{item.name}</p>
                            <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                          </div>
                          <span className="text-sm font-bold">{formatPrice(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="bg-gray-50 dark:bg-dark-surface rounded-xl p-4 space-y-2 text-sm">
                      <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">Shipping to:</p>
                      <p className="text-gray-600 dark:text-gray-400">{address.fullName}</p>
                      <p className="text-gray-600 dark:text-gray-400">{address.street}, {address.city}, {address.state} {address.zip}</p>
                      <p className="text-gray-600 dark:text-gray-400 mt-3 pt-3 border-t border-gray-100 dark:border-dark-border">
                        Payment: {PAYMENT_METHODS.find((m) => m.id === payment.method)?.label}
                      </p>
                      <p className="text-gray-500 text-xs">Estimated delivery: {getEstimatedDelivery(5)}</p>
                    </div>
                  </motion.div>
                )}

                {/* Nav Buttons */}
                <div className="flex justify-between mt-8 pt-6 border-t border-gray-100 dark:border-dark-border">
                  {step > 0 ? (
                    <button onClick={() => setStep(step - 1)} className="btn-secondary px-6">← Back</button>
                  ) : <div />}
                  {step < STEPS.length - 1 ? (
                    <button onClick={handleNextStep} className="btn-primary px-8">Continue →</button>
                  ) : (
                    <button onClick={handlePlaceOrder} disabled={isPlacing} className="btn-primary px-8">
                      {isPlacing ? (
                        <span className="flex items-center gap-2"><Spinner size="sm" /> Processing…</span>
                      ) : `Place Order · ${formatPrice(totals.total)}`}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Summary sidebar */}
            <div className="card p-5 h-fit sticky top-24 space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Order Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatPrice(totals.subtotal)}</span></div>
                <div className="flex justify-between text-gray-500">
                  <span>Shipping</span>
                  <span className={totals.shipping === 0 ? "text-green-500" : ""}>{totals.shipping === 0 ? "FREE" : formatPrice(totals.shipping)}</span>
                </div>
                <div className="flex justify-between text-gray-500"><span>Tax (18%)</span><span>{formatPrice(totals.tax)}</span></div>
                <div className="flex justify-between font-bold text-gray-900 dark:text-white text-base pt-2 border-t border-gray-100 dark:border-dark-border">
                  <span>Total</span><span>{formatPrice(totals.total)}</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const FormField = ({ label, value, onChange, error, placeholder, colSpan = false }) => (
  <div className={colSpan ? "sm:col-span-2" : ""}>
    <label className="label">{label}</label>
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`input-field ${error ? "border-red-400 focus:ring-red-300" : ""}`}
    />
    {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
  </div>
);

export default CheckoutPage;
