// ============================================================
// src/features/products/components/ProductFilters.jsx
// ============================================================

import React, { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { setFilter, resetFilters, selectFilters } from "../slice";
import { CATEGORIES, SORT_OPTIONS } from "../../../constants";

const ProductFilters = ({ onClose }) => {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);

  const handleCategory = useCallback((cat) => {
    dispatch(setFilter({ category: cat }));
  }, [dispatch]);

  const handleSort = useCallback((sortBy) => {
    dispatch(setFilter({ sortBy }));
  }, [dispatch]);

  const handleReset = useCallback(() => {
    dispatch(resetFilters());
  }, [dispatch]);

  const hasActiveFilters =
    filters.category !== "all" ||
    filters.sortBy !== "featured";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold text-gray-900 dark:text-white">Filters</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className={`text-xs font-medium transition-colors ${
              hasActiveFilters ? "text-brand-500 hover:text-brand-600" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            Clear Filters
          </button>
          {onClose && (
            <button onClick={onClose} className="lg:hidden btn-ghost p-1.5 rounded-lg">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Sort */}
      <FilterSection title="Sort By">
        <div className="space-y-1.5">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleSort(opt.value)}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-left transition-all
                ${filters.sortBy === opt.value
                  ? "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 font-medium"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-border"
                }`}
            >
              {filters.sortBy === opt.value && (
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 flex-shrink-0" />
              )}
              {opt.label}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Categories */}
      <FilterSection title="Category">
        <div className="space-y-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategory(cat.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-left transition-all
                ${filters.category === cat.id
                  ? "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 font-medium"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-border"
                }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </FilterSection>


    </div>
  );
};

const FilterSection = ({ title, children }) => (
  <div>
    <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-500 uppercase tracking-wider mb-3">
      {title}
    </h4>
    {children}
  </div>
);

export default ProductFilters;
