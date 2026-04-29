// ============================================================
// src/components/layout/Layout.js
// ============================================================
import React from "react";
import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CartDrawer from "../../features/cart/components/CartDrawer";
import { selectCartIsOpen } from "../../features/cart/slice";
import { useScrollLock } from "../../hooks";

const Layout = () => {
  const cartOpen = useSelector(selectCartIsOpen);
  useScrollLock(cartOpen);

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-dark-bg transition-colors duration-300">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
};

export default Layout;
