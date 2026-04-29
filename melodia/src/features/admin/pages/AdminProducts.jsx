// ============================================================
// src/features/admin/pages/AdminProducts.jsx
// Full CRUD for products
// ============================================================

import React, { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import {
  fetchProducts, createProduct, updateProduct, deleteProduct,
  selectAllProducts, selectProductsLoading,
} from "../../products/slice";
import { formatPrice } from "../../../utils";
import { CATEGORIES } from "../../../constants";
import { Spinner, Skeleton, Badge } from "../../../components/ui/index";

const EMPTY_FORM = {
  name: "", brand: "", category: "guitars", price: "", originalPrice: "",
  discount: 0, stock: "", description: "", images: [],
  isFeatured: false, isNewArrival: false, isBestseller: false,
};

const AdminProducts = () => {
  const dispatch = useDispatch();
  const products = useSelector(selectAllProducts);
  const isLoading = useSelector(selectProductsLoading);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: product.price,
      originalPrice: product.originalPrice,
      discount: product.discount,
      stock: product.stock,
      description: product.description,
      images: product.images ? product.images.filter(img => img) : [],
      isFeatured: product.isFeatured,
      isNewArrival: product.isNewArrival,
      isBestseller: product.isBestseller,
    });
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.brand || !form.price || !form.stock) {
      toast.error("Please fill in all required fields.");
      return;
    }
    setSaving(true);
    try {
      const data = {
        ...form,
        price: parseFloat(form.price),
        originalPrice: parseFloat(form.originalPrice || form.price),
        stock: parseInt(form.stock),
        discount: parseInt(form.discount || 0),
        rating: editingProduct?.rating || 0,
        reviewCount: editingProduct?.reviewCount || 0,
      };

      if (editingProduct) {
        await dispatch(updateProduct({ id: editingProduct.id, data }));
        toast.success("Product updated successfully");
      } else {
        await dispatch(createProduct(data));
        toast.success("Product created successfully");
      }
      setModalOpen(false);
    } catch {
      toast.error("Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await dispatch(deleteProduct(id));
    toast.success("Product deleted");
    setDeleteConfirm(null);
  };

  const updateField = useCallback((key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
  }, []);

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const currentImages = form.images.filter((img) => img);
    const remainingSlots = 5 - currentImages.length;
    const filesToProcess = files.slice(0, remainingSlots);

    if (files.length > remainingSlots) {
      toast.error(`You can only upload up to 5 images. Showing first ${remainingSlots} allowed.`);
    }

    Promise.all(filesToProcess.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
    })).then(results => {
      const newImages = [...currentImages, ...results].slice(0, 5);
      updateField("images", newImages);
    });
  };

  const handleAddExternalImage = (url) => {
    const currentImages = form.images.filter((img) => img);
    if (currentImages.length >= 5) {
      toast.error("Maximum 5 images allowed.");
      return;
    }
    if (url) {
      const newImages = [...currentImages, url].slice(0, 5);
      updateField("images", newImages);
    }
  };

  const removeImage = (indexToRemove) => {
    const newImages = form.images.filter((img, idx) => idx !== indexToRemove);
    updateField("images", newImages);
  };

  return (
    <>
      <Helmet><title>Manage Products – Admin</title></Helmet>
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="section-title">Product Management</h1>
              <p className="text-gray-500 mt-1">{products.length} total products</p>
            </div>
            <button onClick={openCreate} className="btn-primary px-6 py-3 rounded-xl">
              ➕ Add Product
            </button>
          </div>

          {/* Search */}
          <div className="card p-4 mb-6">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name or brand…"
              className="input-field"
            />
          </div>

          {/* Table */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-dark-border bg-gray-50 dark:bg-dark-surface">
                    <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Product</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Category</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Price</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Stock</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Tags</th>
                    <th className="text-right px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-dark-border">
                  {isLoading
                    ? Array.from({ length: 5 }).map((_, i) => (
                        <tr key={i}>
                          {Array.from({ length: 6 }).map((__, j) => (
                            <td key={j} className="px-5 py-4">
                              <Skeleton className="h-4 w-full" />
                            </td>
                          ))}
                        </tr>
                      ))
                    : filtered.map((product) => (
                        <tr key={product.id} className="hover:bg-gray-50/50 dark:hover:bg-dark-surface/50 transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={product.images?.[0]}
                                alt={product.name}
                                className="w-12 h-12 rounded-xl object-cover bg-gray-100 dark:bg-dark-border flex-shrink-0"
                                onError={(e) => { e.target.src = "https://via.placeholder.com/48x48/1a1a1a/f0740d?text=🎵"; }}
                              />
                              <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white max-w-[200px] truncate">{product.name}</p>
                                <p className="text-xs text-gray-400">{product.brand} · {product.sku || product.id}</p>
                                {product.images?.[0] && (
                                  <a href={product.images[0]} download={`product-${product.id}-image`} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-500 hover:underline mt-1 inline-block">
                                    View / Download Image
                                  </a>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 hidden sm:table-cell">
                            <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">{product.category}</span>
                          </td>
                          <td className="px-5 py-4">
                            <div>
                              <p className="text-sm font-bold text-gray-900 dark:text-white">{formatPrice(product.price)}</p>
                              {product.discount > 0 && (
                                <p className="text-xs text-green-500">-{product.discount}%</p>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-4 hidden md:table-cell">
                            <span className={`text-sm font-medium ${
                              product.stock === 0 ? "text-red-500" :
                              product.stock <= 5 ? "text-yellow-600" : "text-green-600"
                            }`}>
                              {product.stock === 0 ? "Out of Stock" : product.stock}
                            </span>
                          </td>
                          <td className="px-5 py-4 hidden lg:table-cell">
                            <div className="flex gap-1 flex-wrap">
                              {product.isFeatured && <Badge variant="brand">Featured</Badge>}
                              {product.isBestseller && <Badge variant="success">Bestseller</Badge>}
                              {product.isNewArrival && <Badge variant="new">New</Badge>}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openEdit(product)}
                                className="px-3 py-1.5 text-xs font-medium text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10 rounded-lg transition-colors"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(product)}
                                className="px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
              {!isLoading && filtered.length === 0 && (
                <div className="text-center py-12 text-gray-400">No products found.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Product Form Modal ── */}
      <AnimatePresence>
        {modalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white dark:bg-dark-surface rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-gray-100 dark:border-dark-border flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold text-gray-900 dark:text-white">
                    {editingProduct ? "Edit Product" : "Add New Product"}
                  </h2>
                  <button onClick={() => setModalOpen(false)} className="btn-ghost p-2 rounded-xl">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="p-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AdminField label="Product Name *" colSpan>
                      <input value={form.name} onChange={(e) => updateField("name", e.target.value)} className="input-field" placeholder="e.g., Fender Stratocaster" />
                    </AdminField>
                    <AdminField label="Brand *">
                      <input value={form.brand} onChange={(e) => updateField("brand", e.target.value)} className="input-field" placeholder="e.g., Fender" />
                    </AdminField>
                    <AdminField label="Category">
                      <select value={form.category} onChange={(e) => updateField("category", e.target.value)} className="input-field">
                        {CATEGORIES.filter((c) => c.id !== "all").map((c) => (
                          <option key={c.id} value={c.id}>{c.label}</option>
                        ))}
                      </select>
                    </AdminField>
                    <AdminField label="Price (INR*)">
                      <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => updateField("price", e.target.value)} className="input-field" placeholder="0.00" />
                    </AdminField>
                    <AdminField label="Original Price">
                      <input type="number" min="0" step="0.01" value={form.originalPrice} onChange={(e) => updateField("originalPrice", e.target.value)} className="input-field" placeholder="0.00" />
                    </AdminField>
                    <AdminField label="Discount (%)">
                      <input type="number" min="0" max="99" value={form.discount} onChange={(e) => updateField("discount", e.target.value)} className="input-field" />
                    </AdminField>
                    <AdminField label="Stock Quantity *">
                      <input type="number" min="0" value={form.stock} onChange={(e) => updateField("stock", e.target.value)} className="input-field" />
                    </AdminField>
                    <AdminField label="Product Images (Max 5)" colSpan>
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-2">
                          <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="input-field w-full file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 dark:file:bg-brand-500/10 dark:file:text-brand-400" disabled={form.images.filter(i=>i).length >= 5} />
                          <div className="flex items-center gap-2 mt-1">
                            <input type="text" id="externalImageUrl" placeholder="Or enter external image URL" className="input-field flex-1 text-sm" disabled={form.images.filter(i=>i).length >= 5} onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddExternalImage(e.target.value);
                                e.target.value = '';
                              }
                            }} />
                            <button type="button" onClick={() => {
                              const input = document.getElementById('externalImageUrl');
                              if (input && input.value) {
                                handleAddExternalImage(input.value);
                                input.value = '';
                              }
                            }} disabled={form.images.filter(i=>i).length >= 5} className="btn-secondary whitespace-nowrap px-4 py-2 text-sm rounded-xl">Add URL</button>
                          </div>
                        </div>
                        {form.images.filter(img => img).length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs text-gray-500 mb-2">Previews:</p>
                            <div className="flex gap-2 flex-wrap">
                              {form.images.filter(img => img).map((img, idx) => (
                                <div key={idx} className="relative group">
                                  <img src={img} alt={`Preview ${idx + 1}`} className="h-20 w-20 object-cover rounded-xl border border-gray-200 dark:border-dark-border" />
                                  <button type="button" onClick={() => removeImage(idx)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity">✕</button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </AdminField>
                    <AdminField label="Description" colSpan>
                      <textarea
                        value={form.description}
                        onChange={(e) => updateField("description", e.target.value)}
                        rows={3}
                        className="input-field resize-none"
                        placeholder="Product description…"
                      />
                    </AdminField>
                  </div>

                  {/* Toggles */}
                  <div className="flex gap-6 flex-wrap">
                    {[
                      { key: "isFeatured", label: "Featured" },
                      { key: "isNewArrival", label: "New Arrival" },
                      { key: "isBestseller", label: "Bestseller" },
                    ].map(({ key, label }) => (
                      <label key={key} className="flex items-center gap-2 cursor-pointer">
                        <div
                          onClick={() => updateField(key, !form[key])}
                          className={`w-10 h-5 rounded-full transition-colors ${form[key] ? "bg-brand-500" : "bg-gray-200 dark:bg-dark-border"}`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full shadow m-0.5 transition-transform ${form[key] ? "translate-x-5" : ""}`} />
                        </div>
                        <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="p-6 border-t border-gray-100 dark:border-dark-border flex gap-3 justify-end">
                  <button onClick={() => setModalOpen(false)} className="btn-secondary px-6">Cancel</button>
                  <button onClick={handleSave} disabled={saving} className="btn-primary px-8 rounded-xl">
                    {saving ? <Spinner size="sm" /> : editingProduct ? "Update Product" : "Create Product"}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Delete Confirm Modal ── */}
      <AnimatePresence>
        {deleteConfirm && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirm(null)} className="fixed inset-0 bg-black/60 z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center">
                <div className="text-5xl mb-4">⚠️</div>
                <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white mb-2">Delete Product?</h3>
                <p className="text-sm text-gray-500 mb-8">
                  Are you sure you want to delete <strong>"{deleteConfirm.name}"</strong>? This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <button onClick={() => setDeleteConfirm(null)} className="btn-secondary flex-1">Cancel</button>
                  <button onClick={() => handleDelete(deleteConfirm.id)} className="flex-1 px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors font-medium text-sm">
                    Yes, Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

const AdminField = ({ label, children, colSpan = false }) => (
  <div className={colSpan ? "sm:col-span-2" : ""}>
    <label className="label">{label}</label>
    {children}
  </div>
);

export default AdminProducts;
