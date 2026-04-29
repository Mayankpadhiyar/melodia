// src/features/wishlist/WishlistPage.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { selectWishlistItems, toggleWishlist } from "./slice";
import { addToCart } from "../cart/slice";
import { EmptyState, StarRating, Badge } from "../../components/ui/index";
import { formatPrice } from "../../utils";

const WishlistPage = () => {
  const dispatch = useDispatch();
  const items = useSelector(selectWishlistItems);

  return (
    <>
      <Helmet><title>Wishlist – JustSoulfulStore</title></Helmet>
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="section-title">My Wishlist</h1>
            <span className="text-sm text-gray-500">{items.length} item{items.length !== 1 ? "s" : ""}</span>
          </div>

          {items.length === 0 ? (
            <EmptyState
              icon="❤️"
              title="Your wishlist is empty"
              description="Save instruments you love by clicking the heart icon on any product."
              action={<Link to="/products" className="btn-primary">Explore Instruments</Link>}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {items.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  layout
                  className="card overflow-hidden group"
                >
                  <div className="relative aspect-square overflow-hidden bg-gray-50 dark:bg-dark-border">
                    <Link to={`/products/${item.id}`}>
                      <img src={item.image} alt={item.name}
                        className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => { e.target.src = "https://via.placeholder.com/300x300/1a1a1a/f0740d?text=🎵"; }} />
                    </Link>
                    <button
                      onClick={() => { dispatch(toggleWishlist(item)); toast("Removed from wishlist", { icon: "💔" }); }}
                      className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow text-red-500 hover:scale-110 transition-transform"
                    >
                      ❤️
                    </button>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-brand-500 font-medium uppercase tracking-wide mb-1">{item.brand}</p>
                    <Link to={`/products/${item.id}`}>
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2 hover:text-brand-500 mb-2">{item.name}</h3>
                    </Link>

                    <div className="flex items-center justify-between mt-3">
                      <div>
                        <span className="font-bold text-gray-900 dark:text-white">{formatPrice(item.price)}</span>
                        {item.originalPrice > item.price && (
                          <span className="ml-2 text-xs text-gray-400 line-through">{formatPrice(item.originalPrice)}</span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => { dispatch(addToCart(item)); toast.success("Added to cart!"); }}
                      disabled={item.stock === 0}
                      className="btn-primary w-full mt-3 py-2.5 text-sm rounded-xl"
                    >
                      {item.stock === 0 ? "Out of Stock" : "Add to Cart"}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default WishlistPage;
