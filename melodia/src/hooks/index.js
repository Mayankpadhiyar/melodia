// ============================================================
// src/hooks/index.js
// Custom reusable React hooks
// ============================================================

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { selectIsAuthenticated } from "../features/auth/slice";
import { debounce } from "../utils";

// ─── useDebounce ──────────────────────────────────────────────────────────────

/**
 * Debounced value hook – delays updating the returned value
 */
export const useDebounce = (value, delay = 400) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};

// ─── useRequireAuth ───────────────────────────────────────────────────────────

/**
 * Redirect to login if not authenticated
 */
export const useRequireAuth = (redirectTo = "/login") => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  return isAuthenticated;
};

// ─── useLocalStorage ─────────────────────────────────────────────────────────

/**
 * Synchronized localStorage state hook
 */
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback((value) => {
    try {
      setStoredValue(value);
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(e);
    }
  }, [key]);

  return [storedValue, setValue];
};

// ─── useOnClickOutside ────────────────────────────────────────────────────────

/**
 * Trigger callback when clicking outside of element
 */
export const useOnClickOutside = (ref, handler) => {
  const savedHandler = useRef();

  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const listener = (e) => {
      if (!ref.current || ref.current.contains(e.target)) return;
      if (savedHandler.current) savedHandler.current(e);
    };
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref]);
};

// ─── useScrollLock ────────────────────────────────────────────────────────────

/**
 * Lock/unlock body scroll (for modals, sidebars)
 */
export const useScrollLock = (locked) => {
  useEffect(() => {
    if (locked) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [locked]);
};

// ─── useIntersectionObserver ──────────────────────────────────────────────────

/**
 * Detect when element enters viewport (for lazy loading)
 */
export const useIntersectionObserver = (options = {}) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, options);

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [options]);

  return [ref, isVisible];
};

// ─── usePreviousValue ─────────────────────────────────────────────────────────

export const usePreviousValue = (value) => {
  const ref = useRef();
  useEffect(() => { ref.current = value; });
  return ref.current;
};

// ─── useWindowSize ────────────────────────────────────────────────────────────

export const useWindowSize = () => {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handler = debounce(() => {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    }, 200);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  return size;
};

// ─── useCart ─────────────────────────────────────────────────────────────────

/**
 * Convenience hook for cart actions and state
 */
export const useCart = () => {
  const dispatch = useDispatch();
  const { addToCart, removeFromCart, incrementQuantity, decrementQuantity, clearCart } = require("../features/cart/slice");
  const { selectCartItems, selectCartTotals, selectCartItemCount } = require("../features/cart/slice");
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const itemCount = useSelector(selectCartItemCount);

  return {
    items,
    totals,
    itemCount,
    addItem: useCallback((product) => dispatch(addToCart(product)), [dispatch]),
    removeItem: useCallback((id) => dispatch(removeFromCart(id)), [dispatch]),
    increment: useCallback((id) => dispatch(incrementQuantity(id)), [dispatch]),
    decrement: useCallback((id) => dispatch(decrementQuantity(id)), [dispatch]),
    clear: useCallback(() => dispatch(clearCart()), [dispatch]),
  };
};

// ─── useMediaQuery ────────────────────────────────────────────────────────────

export const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const listener = (e) => setMatches(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [query]);

  return matches;
};
