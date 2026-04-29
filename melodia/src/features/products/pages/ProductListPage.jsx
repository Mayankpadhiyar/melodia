// ============================================================
// src/features/products/pages/ProductListPage.jsx
// ============================================================

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import {
  fetchProducts, setFilter, resetFilters, setPage,
  selectPaginatedProducts, selectProductsLoading, selectFilters,
  selectPagination, selectProductsError, selectFilteredProducts,
} from "../slice";
import ProductCard from "../components/ProductCard";
import ProductFilters from "../components/ProductFilters";
import { ProductCardSkeleton, EmptyState } from "../../../components/ui/index";
import { useDebounce } from "../../../hooks";
import { SEARCH_DEBOUNCE_MS } from "../../../constants";

const ProductListPage = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");

  const products = useSelector(selectPaginatedProducts);
  const filteredProducts = useSelector(selectFilteredProducts);
  const isLoading = useSelector(selectProductsLoading);
  const filters = useSelector(selectFilters);
  const pagination = useSelector(selectPagination);
  const error = useSelector(selectProductsError);

  const debouncedSearch = useDebounce(searchInput, SEARCH_DEBOUNCE_MS);

  // Load products & apply URL params
  useEffect(() => {
    dispatch(fetchProducts()).then(() => {
      const cat = searchParams.get("category");
      if (cat) dispatch(setFilter({ category: cat }));
    });
  }, [dispatch, searchParams]);

  // Sync debounced search to store
  useEffect(() => {
    dispatch(setFilter({ search: debouncedSearch }));
  }, [debouncedSearch, dispatch]);

  const handlePage = useCallback((page) => {
    dispatch(setPage(page));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [dispatch]);

  const pageNumbers = useMemo(() => {
    const total = pagination.totalPages;
    const current = pagination.currentPage;
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages = [1];
    if (current > 3) pages.push("...");
    for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) pages.push(i);
    if (current < total - 2) pages.push("...");
    pages.push(total);
    return pages;
  }, [pagination.totalPages, pagination.currentPage]);

  return (
    <>
      <Helmet><title>All Instruments – JustSoulfulStore</title></Helmet>

      <div className="min-h-screen bg-white dark:bg-dark-bg">
        {/* Header */}
        <div className="bg-gray-50 dark:bg-dark-surface border-b border-gray-200 dark:border-dark-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="section-title mb-2">All Instruments</h1>
            <p className="text-gray-500 text-sm">
              {isLoading ? "Loading…" : `${pagination.total} products found`}
              {filters.category !== "all" && ` in "${filters.category}"`}
              {filters.search && ` for "${filters.search}"`}
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Search + Filter Toggle Row */}
          <div className="flex gap-3 mb-6">
            <div className="flex-1 relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name, brand, or category…"
                className="input-field pl-9"
              />
              {searchInput && (
                <button
                  onClick={() => { setSearchInput(""); dispatch(setFilter({ search: "" })); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >✕</button>
              )}
            </div>
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="lg:hidden btn-secondary flex items-center gap-2 px-4"
            >
              <FilterIcon />
              Filters
            </button>
          </div>

          <div className="flex gap-8">
            {/* Sidebar Filters – Desktop */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <div className="sticky top-24 card p-5">
                <ProductFilters />
              </div>
            </aside>

            {/* Mobile Filter Drawer */}
            <AnimatePresence>
              {filtersOpen && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setFiltersOpen(false)}
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                  />
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "-100%" }}
                    className="fixed inset-y-0 left-0 w-80 bg-white dark:bg-dark-surface z-50 overflow-y-auto p-5 shadow-2xl lg:hidden"
                  >
                    <ProductFilters onClose={() => setFiltersOpen(false)} />
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {/* Product Grid */}
            <div className="flex-1 min-w-0">
              {error ? (
                <EmptyState
                  icon="⚠️"
                  title="Something went wrong"
                  description={error}
                  action={
                    <button onClick={() => dispatch(fetchProducts())} className="btn-primary">
                      Try Again
                    </button>
                  }
                />
              ) : isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {Array.from({ length: 9 }).map((_, i) => <ProductCardSkeleton key={i} />)}
                </div>
              ) : products.length === 0 ? (
                <EmptyState
                  icon="🔍"
                  title="No instruments found"
                  description="Try adjusting your search or clearing some filters."
                  action={
                    <button onClick={() => { dispatch(resetFilters()); setSearchInput(""); }} className="btn-primary">
                      Clear Filters
                    </button>
                  }
                />
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {products.map((p, i) => (
                      <ProductCard key={p.id} product={p} index={i} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {pagination.totalPages > 1 && (
                    <div className="flex justify-center items-center gap-2 mt-12">
                      <button
                        onClick={() => handlePage(pagination.currentPage - 1)}
                        disabled={pagination.currentPage === 1}
                        className="btn-secondary px-3 py-2 disabled:opacity-40"
                      >
                        ←
                      </button>
                      {pageNumbers.map((page, i) =>
                        page === "..." ? (
                          <span key={`dots-${i}`} className="px-2 text-gray-400">…</span>
                        ) : (
                          <button
                            key={page}
                            onClick={() => handlePage(page)}
                            className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${page === pagination.currentPage
                                ? "bg-brand-500 text-white shadow-brand-glow/30"
                                : "btn-ghost"
                              }`}
                          >
                            {page}
                          </button>
                        )
                      )}
                      <button
                        onClick={() => handlePage(pagination.currentPage + 1)}
                        disabled={pagination.currentPage === pagination.totalPages}
                        className="btn-secondary px-3 py-2 disabled:opacity-40"
                      >
                        →
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const FilterIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
  </svg>
);

export default ProductListPage;
