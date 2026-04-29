// ============================================================
// src/components/ui/PageLoader.jsx
// ============================================================
import React from "react";
import { motion } from "framer-motion";

export const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      className="w-10 h-10 border-3 border-gray-200 border-t-brand-500 rounded-full"
      style={{ borderWidth: "3px" }}
    />
  </div>
);

export default PageLoader;

// ============================================================
// src/components/ui/Skeleton.jsx
// ============================================================
export const Skeleton = ({ className = "", ...props }) => (
  <div
    className={`shimmer rounded-xl ${className}`}
    {...props}
  />
);

export const ProductCardSkeleton = () => (
  <div className="card p-0 overflow-hidden">
    <Skeleton className="h-56 w-full rounded-none rounded-t-2xl" />
    <div className="p-4 space-y-3">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-10 w-full" />
    </div>
  </div>
);

// ============================================================
// src/components/ui/StarRating.jsx
// ============================================================
export const StarRating = ({ rating, size = "sm", showCount, count }) => {
  const stars = Array.from({ length: 5 }, (_, i) => {
    if (i < Math.floor(rating)) return "full";
    if (i < rating) return "half";
    return "empty";
  });

  const sizeClass = size === "lg" ? "w-5 h-5" : "w-4 h-4";

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {stars.map((type, i) => (
          <svg key={i} className={sizeClass} viewBox="0 0 20 20">
            {type === "full" && (
              <path fill="#f59e0b" d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            )}
            {type === "half" && (
              <>
                <defs>
                  <linearGradient id={`half-${i}`}>
                    <stop offset="50%" stopColor="#f59e0b" />
                    <stop offset="50%" stopColor="#d1d5db" />
                  </linearGradient>
                </defs>
                <path fill={`url(#half-${i})`} d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </>
            )}
            {type === "empty" && (
              <path fill="#d1d5db" d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            )}
          </svg>
        ))}
      </div>
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{rating.toFixed(1)}</span>
      {showCount && count !== undefined && (
        <span className="text-xs text-gray-400">({count.toLocaleString()})</span>
      )}
    </div>
  );
};

// ============================================================
// src/components/ui/Badge.jsx
// ============================================================
export const Badge = ({ children, variant = "default", className = "" }) => {
  const variants = {
    default: "bg-gray-100 text-gray-700 dark:bg-dark-border dark:text-gray-300",
    brand: "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-400",
    success: "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400",
    warning: "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400",
    danger: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400",
    sale: "bg-brand-500 text-white",
    new: "bg-green-500 text-white",
    featured: "bg-purple-500 text-white",
  };

  return (
    <span className={`badge ${variants[variant] || variants.default} ${className}`}>
      {children}
    </span>
  );
};

// ============================================================
// src/components/ui/EmptyState.jsx
// ============================================================
export const EmptyState = ({ icon = "🎵", title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
    <div className="text-6xl mb-4">{icon}</div>
    <h3 className="font-display text-2xl font-semibold text-gray-800 dark:text-white mb-2">{title}</h3>
    {description && <p className="text-gray-500 mb-8 max-w-sm">{description}</p>}
    {action}
  </div>
);

// ============================================================
// src/components/ui/Spinner.jsx
// ============================================================
export const Spinner = ({ size = "md" }) => {
  const sizes = { sm: "w-4 h-4", md: "w-6 h-6", lg: "w-10 h-10" };
  return (
    <div
      className={`${sizes[size]} border-2 border-gray-200 border-t-brand-500 rounded-full animate-spin`}
    />
  );
};

// ============================================================
// src/components/ui/Logo.jsx
// ============================================================
export { Logo } from "./Logo";
