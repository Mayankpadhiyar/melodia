// ============================================================
// src/components/layout/Navbar.jsx
// ============================================================

import React, { useState, useRef, useCallback, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { logout, selectIsAuthenticated, selectUser, selectIsAdmin } from "../../features/auth/slice";
import { selectCartItemCount, toggleCart } from "../../features/cart/slice";
import { toggleTheme, selectTheme } from "../../features/ui/slice";
import { setFilter } from "../../features/products/slice";
import { Logo } from "../../components/ui";
import { useOnClickOutside, useDebounce } from "../../hooks";
import { CATEGORIES } from "../../constants";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const isAdmin = useSelector(selectIsAdmin);
  const cartCount = useSelector(selectCartItemCount);
  const theme = useSelector(selectTheme);

  const [searchValue, setSearchValue] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);

  useEffect(() => {
    setUserMenuOpen(false);
    setSearchOpen(false);
    setMobileOpen(false);
    setCategoryMenuOpen(false);
  }, [location.pathname]);

  const userMenuRef = useRef(null);
  const searchRef = useRef(null);
  const hoverTimeoutRef = useRef(null);

  useOnClickOutside(userMenuRef, () => setUserMenuOpen(false));
  useOnClickOutside(searchRef, () => setSearchOpen(false));

  const handleUserMenuEnter = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setUserMenuOpen(true);
  };

  const handleUserMenuLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setUserMenuOpen(false);
    }, 200);
  };

  const handleSearch = useCallback((e) => {
    e.preventDefault();
    if (!searchValue.trim()) return;
    dispatch(setFilter({ search: searchValue }));
    navigate("/products");
    setSearchOpen(false);
    setSearchValue("");
  }, [searchValue, dispatch, navigate]);

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Logged out successfully");
    navigate("/");
    setUserMenuOpen(false);
  };

  const navLinks = [
    { to: "/products", label: "All Instruments" },
    { to: "/products?category=guitars", label: "Guitars" },
    { to: "/products?category=pianos", label: "Pianos" },
    { to: "/products?category=drums", label: "Drums" },
    { to: "/products?category=strings", label: "Strings" },
  ];

  return (
    <header className="sticky top-0 z-50 glass border-b border-gray-200/50 dark:border-dark-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <Logo />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium transition-colors duration-200 hover:text-brand-500
                  ${location.pathname === link.to
                    ? "text-brand-500"
                    : "text-gray-600 dark:text-gray-400"}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">

            {/* Search */}
            <div className="relative" ref={searchRef}>
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="btn-ghost p-2 rounded-xl"
                aria-label="Search"
              >
                <SearchIcon />
              </button>
              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    className="absolute right-0 top-full mt-2 w-80 card p-3 shadow-xl"
                  >
                    <form onSubmit={handleSearch} className="flex gap-2">
                      <input
                        autoFocus
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        placeholder="Search instruments, brands…"
                        className="input-field py-2 text-sm"
                      />
                      <button type="submit" className="btn-primary px-4 py-2 text-sm rounded-xl">
                        Go
                      </button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dark Mode */}
            <button
              onClick={() => dispatch(toggleTheme())}
              className="btn-ghost p-2 rounded-xl"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>

            {/* Wishlist */}
            {isAuthenticated && (
              <Link to="/wishlist" className="btn-ghost p-2 rounded-xl" aria-label="Wishlist">
                <HeartIcon />
              </Link>
            )}

            {/* Cart */}
            <button
              onClick={() => dispatch(toggleCart())}
              className="btn-ghost p-2 rounded-xl relative"
              aria-label="Cart"
            >
              <CartIcon />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-brand-500 text-white text-xs rounded-full
                             flex items-center justify-center font-medium"
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </motion.span>
              )}
            </button>

            {/* User Menu */}
            <div 
              className={`relative ${!isAuthenticated ? 'hidden sm:block' : ''}`} 
              ref={userMenuRef}
              onMouseEnter={handleUserMenuEnter}
              onMouseLeave={handleUserMenuLeave}
            >
              {isAuthenticated ? (
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 btn-ghost px-3 py-2 rounded-xl"
                >
                  <div className="w-7 h-7 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center font-medium">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:block text-sm font-medium dark:text-gray-300 max-w-[80px] truncate">
                    {user?.name?.split(" ")[0]}
                  </span>
                </button>
              ) : (
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 btn-ghost px-3 py-2 rounded-xl"
                >
                  <UserIcon />
                  <span className="hidden sm:block text-sm font-medium dark:text-gray-300">Account</span>
                </button>
              )}
              
              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    key="user-dropdown-menu"
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute right-0 top-full mt-2 w-48 card shadow-xl py-2 overflow-hidden z-[100]"
                  >
                    {isAuthenticated ? (
                      <div className="flex flex-col">
                        {isAdmin && (
                          <Link
                            to="/admin"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 text-sm text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10 font-medium"
                          >
                            ⚙️ Admin Panel
                          </Link>
                        )}
                        <Link to="/orders" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-border">
                          📦 My Orders
                        </Link>
                        <Link to="/wishlist" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-border">
                          ❤️ Wishlist
                        </Link>
                        <hr className="my-1 border-gray-100 dark:border-dark-border" />
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 text-left"
                        >
                          🚪 Sign Out
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col p-2 gap-1">
                        <Link to="/login" onClick={() => setUserMenuOpen(false)} className="btn-primary text-sm px-4 py-2 rounded-lg w-full text-center justify-center">
                          Sign In
                        </Link>
                        <Link to="/register" onClick={() => setUserMenuOpen(false)} className="btn-secondary text-sm px-4 py-2 rounded-lg w-full text-center justify-center">
                          Sign Up
                        </Link>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden btn-ghost p-2 rounded-xl"
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden border-t border-gray-100 dark:border-dark-border bg-white dark:bg-dark-surface overflow-hidden"
          >
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-brand-500"
                >
                  {link.label}
                </Link>
              ))}
              <hr className="border-gray-100 dark:border-dark-border" />
              {!isAuthenticated && (
                <div className="flex gap-2 pt-2">
                  <Link to="/login" className="btn-secondary flex-1 text-sm" onClick={() => setMobileOpen(false)}>Sign In</Link>
                  <Link to="/register" className="btn-primary flex-1 text-sm rounded-xl" onClick={() => setMobileOpen(false)}>Sign Up</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const SearchIcon = () => (
  <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);
const CartIcon = () => (
  <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
  </svg>
);
const HeartIcon = () => (
  <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);
const MoonIcon = () => (
  <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
  </svg>
);
const SunIcon = () => (
  <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);
const MenuIcon = () => (
  <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);
const CloseIcon = () => (
  <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);
const UserIcon = () => (
  <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

export default Navbar;
