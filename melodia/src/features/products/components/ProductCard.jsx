// ============================================================
// src/features/products/components/ProductCard.jsx
// ============================================================

import React, { useCallback, memo } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { addToCart, selectIsInCart, incrementQuantity, decrementQuantity, selectCartItemById } from "../../cart/slice";
import { toggleWishlist, selectIsWishlisted } from "../../wishlist/slice";
import { StarRating, Badge } from "../../../components/ui/index";
import { formatPrice } from "../../../utils";

const ProductCard = memo(({ product, index = 0 }) => {
  const dispatch = useDispatch();
  const inCart = useSelector(selectIsInCart(product.id));
  const cartItem = useSelector(selectCartItemById(product.id));
  const isWishlisted = useSelector(selectIsWishlisted(product.id));

  const handleAddToCart = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(addToCart(product));
    toast.success(`${product.name.split(" ").slice(0, 3).join(" ")} added to cart!`);
  }, [dispatch, product]);

  const handleIncrement = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(incrementQuantity(product.id));
  }, [dispatch, product.id]);

  const handleDecrement = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(decrementQuantity(product.id));
  }, [dispatch, product.id]);

  const handleWishlist = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist(product));
    toast(isWishlisted ? "Removed from wishlist" : "Added to wishlist ❤️", {
      icon: isWishlisted ? "💔" : "❤️",
    });
  }, [dispatch, product, isWishlisted]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link to={`/products/${product.id}`} className="group block">
        <div className="card overflow-hidden hover:-translate-y-1 transition-transform duration-300">
          {/* Image */}
          <div className="relative overflow-hidden bg-gray-50 dark:bg-dark-border aspect-square">
            <img
              src={product.images?.[0]}
              alt={product.name}
              className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              onError={(e) => {
                e.target.src = `https://via.placeholder.com/400x400/1a1a1a/f0740d?text=${encodeURIComponent(product.category)}`;
              }}
            />

            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              {product.discount > 0 && (
                <Badge variant="sale">-{product.discount}%</Badge>
              )}
              {product.isNewArrival && <Badge variant="new">New</Badge>}
              {product.isBestseller && <Badge variant="brand">Bestseller</Badge>}
              {product.stock <= 3 && product.stock > 0 && (
                <Badge variant="warning">Only {product.stock} left</Badge>
              )}
              {product.stock === 0 && <Badge variant="danger">Sold Out</Badge>}
            </div>

            {/* Wishlist Button */}
            <button
              onClick={handleWishlist}
              className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center 
                         transition-all duration-200 shadow-sm
                         ${isWishlisted
                  ? "bg-red-500 text-white"
                  : "bg-white/90 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100"
                }`}
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            >
              <svg className="w-4 h-4" fill={isWishlisted ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="p-4">
            <p className="text-xs text-brand-500 font-medium uppercase tracking-wide mb-1">
              {product.brand}
            </p>
            <h3 className="font-medium text-gray-900 dark:text-white text-sm leading-snug mb-2 line-clamp-2 group-hover:text-brand-500 transition-colors">
              {product.name}
            </h3>



            {/* Price + Cart */}
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-lg font-bold text-gray-900 dark:text-white">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice > product.price && (
                  <span className="ml-2 text-xs text-gray-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>

              {inCart ? (
                <div className="flex items-center border border-brand-200 dark:border-brand-500/30 rounded-xl overflow-hidden bg-brand-50/50 dark:bg-brand-500/5">
                  <button
                    onClick={handleDecrement}
                    className="px-2 py-1.5 hover:bg-brand-100 dark:hover:bg-brand-500/20 text-brand-600 dark:text-brand-400 transition-colors"
                  >
                    −
                  </button>
                  <span className="px-2 py-1.5 font-bold text-brand-600 dark:text-brand-400 text-xs min-w-[1.5rem] text-center">
                    {cartItem?.quantity}
                  </span>
                  <button
                    onClick={handleIncrement}
                    disabled={cartItem?.quantity >= product.stock}
                    className="px-2 py-1.5 hover:bg-brand-100 dark:hover:bg-brand-500/20 text-brand-600 dark:text-brand-400 transition-colors disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className="flex items-center gap-1.5 px-3 py-2 bg-brand-500 text-white rounded-xl text-xs font-medium hover:bg-brand-600 transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add
                </button>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
});

ProductCard.displayName = "ProductCard";
export default ProductCard;
