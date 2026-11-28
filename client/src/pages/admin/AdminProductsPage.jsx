import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Search,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  X,
  PoundSterling,
  Tag,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import api from '../../lib/api';
import { formatGBP } from '../../lib/utils';
import { AvailabilityBadge } from '../../components/common/Badge';

export function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [promotionalPrice, setPromotionalPrice] = useState('');
  const [category, setCategory] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState('built_to_order');
  const [stock, setStock] = useState(10);
  const [trackStock, setTrackStock] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [images, setImages] = useState([]);
  const [imageInput, setImageInput] = useState('');
  const [formError, setFormError] = useState('');
  const [actionBanner, setActionBanner] = useState({ type: '', message: '' });
  const [uploadingImage, setUploadingImage] = useState(false);

  // Specifications builder
  const [specs, setSpecs] = useState([{ label: '', value: '' }]);

  // Fetch products
  const { data: productsData, isLoading } = useQuery({
    queryKey: ['admin-products', search],
    queryFn: async () => {
      const res = await api.get(`/products/admin/all?search=${encodeURIComponent(search)}`);
      return res.data.data || [];
    },
  });

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data.data || [];
    },
  });

  const products = productsData || [];
  const categories = categoriesData || [];

  const openCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setShortDescription('');
    setDescription('');
    setPrice('');
    setPromotionalPrice('');
    setCategory(categories[0]?._id || '');
    setAvailabilityStatus('built_to_order');
    setStock(10);
    setTrackStock(false);
    setIsPublished(true);
    setFeatured(false);
    setImages(['https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80']);
    setSpecs([
      { label: 'External Dimensions', value: '8.0m (L) x 2.5m (W) x 3.6m (H)' },
      { label: 'Insulation', value: 'Aerospace Core (U-value 0.16)' },
    ]);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingProduct(p);
    setName(p.name);
    setShortDescription(p.shortDescription || '');
    setDescription(p.description || '');
    setPrice(String(p.price));
    setPromotionalPrice(p.promotionalPrice ? String(p.promotionalPrice) : '');
    setCategory(p.category?._id || p.category);
    setAvailabilityStatus(p.availabilityStatus || 'built_to_order');
    setStock(p.stock || 0);
    setTrackStock(Boolean(p.trackStock));
    setIsPublished(Boolean(p.isPublished));
    setFeatured(Boolean(p.featured));
    setImages(p.images || []);
    setSpecs(p.specifications && p.specifications.length > 0 ? p.specifications : [{ label: '', value: '' }]);
    setFormError('');
    setModalOpen(true);
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    try {
      setUploadingImage(true);
      if (files.length === 1) {
        const formData = new FormData();
        formData.append('image', files[0]);
        const res = await api.post('/uploads/single', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data.success && res.data.url) {
          setImages((prev) => [...prev, res.data.url]);
        }
      } else {
        const formData = new FormData();
        files.slice(0, 10).forEach((file) => {
          formData.append('images', file);
        });
        const res = await api.post('/uploads/multiple', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data.success && Array.isArray(res.data.urls)) {
          setImages((prev) => [...prev, ...res.data.urls]);
        }
      }
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    if (imageInput.trim()) {
      setImages((prev) => [...prev, imageInput.trim()]);
      setImageInput('');
    }
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddSpecRow = () => {
    setSpecs([...specs, { label: '', value: '' }]);
  };

  const handleRemoveSpecRow = (idx) => {
    setSpecs(specs.filter((_, i) => i !== idx));
  };

  const handleSpecChange = (index, field, value) => {
    const updated = [...specs];
    updated[index][field] = value;
    setSpecs(updated);
  };

  // Save product
  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (editingProduct) {
        const res = await api.put(`/products/${editingProduct._id}`, payload);
        return res.data;
      } else {
        const res = await api.post('/products', payload);
        return res.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['public-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setModalOpen(false);
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || err.message || 'Error saving product');
    },
  });

  // Toggle publish
  const togglePublishMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.patch(`/products/${id}/toggle-publish`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['public-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (err) => {
      setActionBanner({ type: 'error', message: err.response?.data?.message || 'Error updating publication status' });
    },
  });

  // Delete product
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/products/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['public-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setActionBanner({ type: 'success', message: 'Product deleted successfully.' });
    },
    onError: (err) => {
      setActionBanner({ type: 'error', message: err.response?.data?.message || 'Error deleting product' });
    },
  });

  // Clear all seed / demo data
  const clearSeedMutation = useMutation({
    mutationFn: async () => {
      const res = await api.delete('/settings/clear-seed');
      return res.data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries();
      setActionBanner({
        type: 'success',
        message: res.message || 'All seed/demo data has been cleared.',
      });
    },
    onError: (err) => {
      setActionBanner({
        type: 'error',
        message: err.response?.data?.message || 'Error clearing seed data',
      });
    },
  });

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !shortDescription.trim() || !description.trim() || !price || !category) {
      setFormError('Please fill in product name, descriptions, category, and price in USD ($)');
      return;
    }

    if (images.length === 0) {
      setFormError('Please upload or provide at least one product image');
      return;
    }

    const filteredSpecs = specs.filter((s) => s.label.trim() && s.value.trim());

    saveMutation.mutate({
      name: name.trim(),
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      price: parseFloat(price),
      promotionalPrice: promotionalPrice ? parseFloat(promotionalPrice) : null,
      category,
      availabilityStatus,
      stock: parseInt(stock, 10) || 0,
      trackStock,
      isPublished,
      featured,
      images,
      specifications: filteredSpecs,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900 tracking-tight">
            Product Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Create, edit, price in USD ($), and manage availability of United States modular dwellings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            disabled={clearSeedMutation.isPending}
            onClick={() => {
              if (
                confirm(
                  'Supprimer toutes les données de démonstration (produits, catégories, avis, commandes de test) ? Votre compte administrateur et vos paramètres seront conservés.'
                )
              ) {
                clearSeedMutation.mutate();
              }
            }}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{clearSeedMutation.isPending ? 'Suppression...' : 'Supprimer données Seed'}</span>
          </button>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-xs shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Modular Dwelling</span>
          </button>
        </div>
      </div>

      {actionBanner.message && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center justify-between ${
            actionBanner.type === 'error'
              ? 'bg-rose-50 border border-rose-200 text-rose-700'
              : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
          }`}
        >
          <span>{actionBanner.message}</span>
          <button onClick={() => setActionBanner({ type: '', message: '' })} className="ml-3 opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm max-w-md relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter products by title or description..."
          className="w-full pl-10 pr-4 py-1.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-700 focus:outline-none"
        />
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400">Loading products from MongoDB...</div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No products found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="py-3.5 px-4">Preview</th>
                  <th className="py-3.5 px-4">Model Name</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price in USD ($)</th>
                  <th className="py-3.5 px-4">Availability</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                        <img
                          src={p.images?.[0] || ''}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{p.name}</p>
                      <p className="text-[11px] text-slate-400 truncate max-w-xs">{p.shortDescription}</p>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-600">
                      {p.category?.name || 'Modular Home'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-serif font-bold text-slate-900">{formatGBP(p.price)}</span>
                      {p.promotionalPrice && (
                        <span className="text-[11px] text-emerald-700 font-semibold block">
                          Promo: {formatGBP(p.promotionalPrice)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <AvailabilityBadge status={p.availabilityStatus} />
                    </td>
                    <td className="py-3 px-4">
                      {p.trackStock ? (
                        <span className="font-semibold text-slate-800">{p.stock} units</span>
                      ) : (
                        <span className="text-slate-400">Untracked</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => togglePublishMutation.mutate(p._id)}
                        className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          p.isPublished
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {p.isPublished ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        <span>{p.isPublished ? 'Published' : 'Draft'}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                      <Link
                        to={`/products/${p.slug || p._id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50"
                        title="View Product"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => openEditModal(p)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-brand-800 hover:bg-slate-100"
                        title="Edit Product"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete ${p.name}?`)) {
                            deleteMutation.mutate(p._id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* ADD / EDIT PRODUCT MODAL */}
      {/* ======================================================== */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 relative my-8">
            <div className="sticky top-0 z-20 bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <h3 className="font-serif text-xl font-bold text-white">
                {editingProduct ? `Edit ${editingProduct.name}` : 'Add New Modular Dwelling'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 sm:p-8 space-y-6">
              {formError && (
                <div className="p-3.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Model Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. The Kensington Villa Pod"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-700"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                    required
                  >
                    {categories.length === 0 ? (
                      <option value="">No categories — create one first</option>
                    ) : (
                      categories.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))
                    )}
                  </select>
                  {categories.length === 0 && (
                    <p className="text-[11px] text-amber-700 mt-1">
                      Please create a category first in{' '}
                      <Link to="/admin/categories" className="underline font-semibold">
                        Categories Management
                      </Link>
                      .
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Availability Status
                  </label>
                  <select
                    value={availabilityStatus}
                    onChange={(e) => setAvailabilityStatus(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                  >
                    <option value="built_to_order">Built to Order</option>
                    <option value="in_stock">In Stock / Ready to Ship</option>
                    <option value="pre_order">Pre-Order</option>
                    <option value="out_of_stock">Out of Stock / Reserved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Regular Price in USD ($) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold">$</span>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="48500"
                      className="w-full pl-7 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-700"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Promotional Price in USD ($) (Optional)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold">$</span>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      value={promotionalPrice}
                      onChange={(e) => setPromotionalPrice(e.target.value)}
                      placeholder="e.g. 44950"
                      className="w-full pl-7 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-700"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Short Description (Cards & Highlights) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    placeholder="Brief 1-2 sentence overview for cards"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Detailed Architectural Description <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Full specifications, engineering notes, passive house standard details..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                    required
                  ></textarea>
                </div>
              </div>

              {/* Images Manager */}
              <div className="space-y-3 pt-3 border-t border-slate-200">
                <label className="block text-xs font-bold text-slate-800">
                  Product Images (Cloudinary & Local Storage)
                </label>

                {/* Upload from Computer */}
                <div className="flex items-center space-x-3">
                  <label className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer inline-flex items-center space-x-2 border border-slate-200">
                    <UploadCloud className="w-4 h-4 text-brand-700" />
                    <span>{uploadingImage ? 'Uploading Images...' : 'Upload Image(s) (Multiple)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={uploadingImage}
                    />
                  </label>

                  <span className="text-xs text-slate-400">or add direct Image URL:</span>
                </div>

                <div className="flex space-x-2">
                  <input
                    type="url"
                    value={imageInput}
                    onChange={(e) => setImageInput(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-3.5 py-1.5 rounded-xl bg-brand-700 text-white text-xs font-semibold"
                  >
                    Add URL
                  </button>
                </div>

                {/* Image Previews */}
                <div className="flex flex-wrap gap-3 pt-2">
                  {images.map((img, i) => (
                    <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 group">
                      <img src={img} alt="Product preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(i)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove image"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Specifications Builder */}
              <div className="space-y-3 pt-3 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-800">
                    Technical Specifications
                  </label>
                  <button
                    type="button"
                    onClick={handleAddSpecRow}
                    className="text-xs font-semibold text-brand-700 hover:underline"
                  >
                    + Add Specification Row
                  </button>
                </div>

                <div className="space-y-2">
                  {specs.map((s, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={s.label}
                        onChange={(e) => handleSpecChange(idx, 'label', e.target.value)}
                        placeholder="Label (e.g. Dimensions)"
                        className="w-1/2 px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                      />
                      <input
                        type="text"
                        value={s.value}
                        onChange={(e) => handleSpecChange(idx, 'value', e.target.value)}
                        placeholder="Value (e.g. 9.8m x 2.55m)"
                        className="w-1/2 px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSpecRow(idx)}
                        className="p-1.5 text-slate-400 hover:text-rose-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visibility and Stock Toggles */}
              <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="w-4 h-4 text-brand-700 rounded"
                  />
                  <span className="font-semibold text-slate-800">Publish immediately to public website</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="w-4 h-4 text-brand-700 rounded"
                  />
                  <span className="font-semibold text-slate-800">Feature on homepage spotlight</span>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="px-6 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs shadow-md disabled:opacity-50"
                >
                  {saveMutation.isPending ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
