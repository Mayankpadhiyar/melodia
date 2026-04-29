// ============================================================
// src/features/products/pages/HomePage.jsx
// ============================================================

import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import {
  fetchProducts,
  selectFeaturedProducts,
  selectBestsellerProducts,
  selectNewArrivals,
  selectProductsLoading,
  setFilter,
} from "../slice";
import ProductCard from "../components/ProductCard";
import { ProductCardSkeleton } from "../../../components/ui/index";
import { CATEGORIES } from "../../../constants";
import { storage } from "../../../utils";
import { STORAGE_KEYS } from "../../../constants";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" } }),
};

const HomePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const featured = useSelector(selectFeaturedProducts);
  const bestsellers = useSelector(selectBestsellerProducts);
  const newArrivals = useSelector(selectNewArrivals);
  const isLoading = useSelector(selectProductsLoading);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const handleCategoryClick = (catId) => {
    dispatch(setFilter({ category: catId }));
    navigate("/products");
  };

  const recentlyViewed = storage.get(STORAGE_KEYS.RECENTLY_VIEWED, []);

  return (
    <>
      <Helmet><title>JustSoulfulStore – Premium Musical Instruments</title></Helmet>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-white dark:from-dark-bg dark:via-dark-bg dark:to-dark-surface min-h-[90vh] flex items-center">
        {/* Decorative circles */}
        <div className="absolute top-20 right-20 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-64 h-64 bg-brand-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial="hidden" animate="show" variants={fadeUp}>
              <h1 className="font-display text-5xl md:text-7xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
                Find Your
                <br />
                <span className="text-gradient">Perfect</span>
                <br />
                Sound
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed mb-10 max-w-lg">
                From vintage Stratocasters to concert grands — discover instruments that inspire. Professional gear for beginners to maestros.
              </p>
              <div className="flex">
                <Link to="/products" className="btn-primary px-8 py-4 text-base rounded-xl shadow-brand-glow">
                  Shop All Instruments
                </Link>
              </div>
            </motion.div>

            {/* Hero visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="hidden lg:block relative"
            >
              <div className="relative w-full aspect-square max-w-lg mx-auto">
                <div className="absolute inset-0 bg-gradient-radial from-brand-500/10 to-transparent rounded-full" />
                <img
                  src="https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=700&q=80"
                  alt="Featured Guitar"
                  className="w-full h-full object-cover rounded-3xl shadow-2xl shadow-brand-500/10 dark:shadow-brand-500/20"
                />
                {/* Floating stat cards */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -left-8 top-1/4 bg-white/80 dark:bg-black/50 backdrop-blur-md border border-white/50 dark:border-white/10 rounded-2xl p-4 shadow-xl"
                >
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">4.9★</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Average Rating</p>
                </motion.div>
                <motion.div
                  animate={{ y: [0, 8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                  className="absolute -right-6 bottom-1/4 bg-white/80 dark:bg-black/50 backdrop-blur-md border border-white/50 dark:border-white/10 rounded-2xl p-4 shadow-xl"
                >
                  <p className="text-2xl font-bold text-brand-500">500+</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Instruments</p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="py-20 bg-gray-50 dark:bg-dark-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
            <SectionHeader label="Browse by Category" title="What do you play?" />
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mt-10">
            {CATEGORIES.filter((c) => c.id !== "all").map((cat, i) => (
              <motion.button
                key={cat.id}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                onClick={() => handleCategoryClick(cat.id)}
                className="group card p-6 flex flex-col items-center gap-3 hover:border-brand-500/30 hover:shadow-brand-glow/20 transition-all duration-300 cursor-pointer"
              >
                <span className="text-4xl group-hover:scale-110 transition-transform duration-300">{cat.icon}</span>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-brand-500 transition-colors">{cat.label}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Products ── */}
      {(isLoading || featured.length > 0) && (
        <ProductSection
          title="Featured Instruments"
          label="Hand-picked for you"
          products={featured}
          isLoading={isLoading}
          link="/products"
        />
      )}

      {/* ── New Arrivals ── */}
      {(isLoading || newArrivals.length > 0) && (
        <div className="bg-gray-50 dark:bg-dark-surface">
          <ProductSection
            title="New Arrivals"
            label="Fresh to the store"
            products={newArrivals}
            isLoading={isLoading}
            link="/products"
          />
        </div>
      )}

      {/* ── Bestsellers ── */}
      {(isLoading || bestsellers.length > 0) && (
        <ProductSection
          title="Bestsellers"
          label="What musicians love"
          products={bestsellers}
          isLoading={isLoading}
          link="/products"
        />
      )}

      {/* ── Recently Viewed ── */}
      {recentlyViewed.length > 0 && (
        <section className="py-20 bg-gray-50 dark:bg-dark-surface">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader label="Your History" title="Recently Viewed" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mt-10">
              {recentlyViewed.slice(0, 5).map((p, i) => (
                <motion.div key={p.id} custom={i} variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
                  <Link to={`/products/${p.id}`} className="group card p-3 flex flex-col gap-2 hover:-translate-y-1 transition-transform duration-300">
                    <div className="aspect-square overflow-hidden rounded-xl bg-gray-100 dark:bg-dark-border">
                      <img src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    </div>
                    <p className="text-xs font-medium text-gray-800 dark:text-gray-200 line-clamp-2">{p.name}</p>
                    <p className="text-sm font-bold text-brand-500">₹{Math.round(p.price)}</p>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA Banner ── */}
      <section className="py-20 bg-brand-500">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
              Ready to find your sound?
            </h2>

            <Link to="/products" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-brand-600 font-medium rounded-xl hover:bg-brand-50 transition-colors shadow-xl">
              Shop Now →
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  );
};

// ─── Sub-Components ────────────────────────────────────────────────────────────

const SectionHeader = ({ label, title, link }) => (
  <div className="flex items-end justify-between">
    <div>
      <p className="text-brand-500 text-sm font-medium uppercase tracking-wide mb-1">{label}</p>
      <h2 className="section-title">{title}</h2>
    </div>
    {link && (
      <Link to={link} className="text-sm text-brand-500 hover:text-brand-600 font-medium hidden sm:block">
        View all →
      </Link>
    )}
  </div>
);

const ProductSection = ({ title, label, products, isLoading, link }) => (
  <section className="py-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }} initial="hidden" whileInView="show" viewport={{ once: true }}>
        <SectionHeader label={label} title={title} link={link} />
      </motion.div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-10">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
          : products.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)
        }
      </div>
    </div>
  </section>
);

export default HomePage;
