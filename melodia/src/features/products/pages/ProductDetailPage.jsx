// ============================================================
// src/features/products/pages/ProductDetailPage.jsx
// ============================================================

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { fetchProductById, clearCurrentProduct, selectCurrentProduct, selectProductDetailLoading, selectProductsError } from "../slice";
import { addToCart, selectCartItemById } from "../../cart/slice";
import { toggleWishlist, selectIsWishlisted } from "../../wishlist/slice";
import { StarRating, Badge, Skeleton } from "../../../components/ui/index";
import { formatPrice, addToRecentlyViewed } from "../../../utils";

const ProductDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const product = useSelector(selectCurrentProduct);
  const isLoading = useSelector(selectProductDetailLoading);
  const error = useSelector(selectProductsError);
  const cartItem = useSelector(selectCartItemById(id));
  const isWishlisted = useSelector(selectIsWishlisted(id));

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    dispatch(fetchProductById(id));
    return () => dispatch(clearCurrentProduct());
  }, [id, dispatch]);

  useEffect(() => {
    if (product) {
      addToRecentlyViewed(product);
      setSelectedImage(0);
      setQuantity(1);
    }
  }, [product]);

  const handlePrevImage = useCallback(() => {
    if (!product?.images) return;
    setSelectedImage((prev) => (prev > 0 ? prev - 1 : product.images.length - 1));
  }, [product]);

  const handleNextImage = useCallback(() => {
    if (!product?.images) return;
    setSelectedImage((prev) => (prev < product.images.length - 1 ? prev + 1 : 0));
  }, [product]);

  const handleAddToCart = useCallback(() => {
    if (!product) return;
    dispatch(addToCart({ ...product, quantity }));
    toast.success(`${product.name.split(" ").slice(0, 3).join(" ")} added to cart!`);
  }, [dispatch, product, quantity]);

  const handleBuyNow = useCallback(() => {
    handleAddToCart();
    navigate("/checkout");
  }, [handleAddToCart, navigate]);

  const handleWishlist = useCallback(() => {
    if (!product) return;
    dispatch(toggleWishlist(product));
    toast(isWishlisted ? "Removed from wishlist" : "Saved to wishlist ❤️");
  }, [dispatch, product, isWishlisted]);

  const reviews = [];

  if (error) return (
    <div className="min-h-screen flex items-center justify-center flex-col gap-4">
      <p className="text-gray-500">Product not found.</p>
      <Link to="/products" className="btn-primary">Back to Products</Link>
    </div>
  );

  return (
    <>
      <Helmet><title>{product ? `${product.name} – JustSoulfulStore` : "Loading…"}</title></Helmet>

      <div className="min-h-screen bg-white dark:bg-dark-bg py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
            <Link to="/" className="hover:text-brand-500">Home</Link>
            <span>/</span>
            <Link to="/products" className="hover:text-brand-500">Products</Link>
            <span>/</span>
            <span className="text-gray-900 dark:text-white truncate max-w-xs">
              {isLoading ? "Loading…" : product?.name}
            </span>
          </nav>

          {isLoading ? (
            <ProductDetailSkeleton />
          ) : product ? (
            <div className="grid lg:grid-cols-2 gap-12">
              {/* ── Images ── */}
              <div className="space-y-4">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="aspect-square overflow-hidden rounded-3xl bg-gray-50 dark:bg-dark-surface border border-gray-100 dark:border-dark-border"
                >
                  <img
                    src={product.images?.[selectedImage]}
                    alt={product.name}
                    className="w-full h-full object-contain p-6"
                    onError={(e) => {
                      e.target.src = `https://via.placeholder.com/600x600/1a1a1a/f0740d?text=${encodeURIComponent(product.category)}`;
                    }}
                  />
                </motion.div>
                {product.images?.length > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePrevImage}
                      className="p-2 rounded-xl border border-gray-200 dark:border-dark-border text-gray-500 hover:text-brand-500 hover:border-brand-500 hover:bg-brand-50 dark:hover:border-brand-500 dark:hover:bg-brand-500/10 transition-all flex-shrink-0"
                      aria-label="Previous image"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <div className="flex gap-3 overflow-x-auto scrollbar-hide flex-1">
                      {product.images.map((img, i) => (
                        <button
                          key={i}
                          onClick={() => setSelectedImage(i)}
                          className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                            selectedImage === i ? "border-brand-500 ring-2 ring-brand-500/20 ring-offset-1 dark:ring-offset-dark-bg" : "border-transparent hover:border-brand-300 dark:hover:border-brand-500/50"
                          }`}
                        >
                          <img src={img} alt={`View ${i + 1}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={handleNextImage}
                      className="p-2 rounded-xl border border-gray-200 dark:border-dark-border text-gray-500 hover:text-brand-500 hover:border-brand-500 hover:bg-brand-50 dark:hover:border-brand-500 dark:hover:bg-brand-500/10 transition-all flex-shrink-0"
                      aria-label="Next image"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>

              {/* ── Details ── */}
              <div className="space-y-6">
                <div>
                  <p className="text-brand-500 text-sm font-medium uppercase tracking-wide mb-1">{product.brand}</p>
                  <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white leading-tight mb-3">
                    {product.name}
                  </h1>
                  <div className="flex items-center gap-4 flex-wrap">
                    <StarRating rating={product.rating} size="lg" showCount count={product.reviewCount} />
                    <div className="flex gap-2">
                      {product.discount > 0 && <Badge variant="sale">-{product.discount}%</Badge>}
                      {product.isNewArrival && <Badge variant="new">New</Badge>}
                      {product.isBestseller && <Badge variant="brand">Bestseller</Badge>}
                    </div>
                  </div>
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-bold text-gray-900 dark:text-white">
                    {formatPrice(product.price)}
                  </span>
                  {product.originalPrice > product.price && (
                    <span className="text-xl text-gray-400 line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                  )}
                  {product.discount > 0 && (
                    <span className="text-green-500 text-sm font-medium">
                      You save {formatPrice(product.originalPrice - product.price)}
                    </span>
                  )}
                </div>

                {/* Stock */}
                <div className="flex items-center gap-2">
                  {product.stock > 0 ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                        {product.stock <= 5 ? `Only ${product.stock} left in stock` : "In Stock"}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                      <span className="text-sm text-red-500 font-medium">Out of Stock</span>
                    </>
                  )}
                </div>

                {/* Quantity */}
                {product.stock > 0 && (
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Quantity:</span>
                    <div className="flex items-center border border-gray-200 dark:border-dark-border rounded-xl overflow-hidden">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-4 py-2 hover:bg-gray-50 dark:hover:bg-dark-border transition-colors text-gray-600 dark:text-gray-400"
                      >−</button>
                      <span className="px-4 py-2 font-medium text-gray-900 dark:text-white min-w-[3rem] text-center">{quantity}</span>
                      <button
                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                        className="px-4 py-2 hover:bg-gray-50 dark:hover:bg-dark-border transition-colors text-gray-600 dark:text-gray-400"
                      >+</button>
                    </div>
                  </div>
                )}

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleAddToCart}
                    disabled={product.stock === 0}
                    className="btn-primary flex-1 py-4 rounded-xl text-base disabled:opacity-50"
                  >
                    {cartItem ? "✓ Added to Cart" : "Add to Cart"}
                  </button>
                  <button
                    onClick={handleBuyNow}
                    disabled={product.stock === 0}
                    className="btn-secondary flex-1 py-4 rounded-xl text-base disabled:opacity-50"
                  >
                    Buy Now
                  </button>
                  <button
                    onClick={handleWishlist}
                    className={`p-4 rounded-xl border transition-all ${
                      isWishlisted
                        ? "bg-red-50 border-red-200 text-red-500 dark:bg-red-500/10 dark:border-red-500/30"
                        : "border-gray-200 dark:border-dark-border text-gray-500 hover:border-red-200 hover:text-red-400"
                    }`}
                    aria-label="Wishlist"
                  >
                    <svg className="w-5 h-5" fill={isWishlisted ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                </div>



                {/* Tabs */}
                <div>
                  <div className="flex border-b border-gray-200 dark:border-dark-border gap-6">
                    <button className="pb-3 text-sm font-medium capitalize transition-all border-b-2 -mb-px border-brand-500 text-brand-500">
                      Description
                    </button>
                  </div>
                  <div className="pt-5">
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">{product.description}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* Reviews */}
          {!isLoading && product && reviews.length > 0 && (
            <section className="mt-16 pt-12 border-t border-gray-100 dark:border-dark-border">
              <h2 className="font-display text-2xl font-bold text-gray-900 dark:text-white mb-8">
                Customer Reviews
              </h2>
              <div className="space-y-6">
                {reviews.map((review) => (
                  <div key={review.id} className="card p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-brand-500 text-white flex items-center justify-center font-medium text-sm flex-shrink-0">
                        {review.avatar}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{review.userName}</p>
                            {review.verified && (
                              <span className="text-xs text-green-500 font-medium">✓ Verified Purchase</span>
                            )}
                          </div>
                          <span className="text-xs text-gray-400">{review.date}</span>
                        </div>
                        <div className="mt-2 mb-3">
                          <StarRating rating={review.rating} />
                          <p className="font-semibold text-gray-900 dark:text-white mt-2">{review.title}</p>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{review.body}</p>
                        <p className="text-xs text-gray-400 mt-3">
                          {review.helpful} people found this helpful
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
};

const ProductDetailSkeleton = () => (
  <div className="grid lg:grid-cols-2 gap-12">
    <Skeleton className="aspect-square rounded-3xl" />
    <div className="space-y-5">
      <Skeleton className="h-5 w-1/4" />
      <Skeleton className="h-10 w-3/4" />
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-12 w-1/2" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
    </div>
  </div>
);

export default ProductDetailPage;
