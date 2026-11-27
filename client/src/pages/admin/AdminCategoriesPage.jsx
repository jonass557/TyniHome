import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Layers, Plus, Edit2, Trash2, X, UploadCloud, AlertCircle, Eye, ExternalLink } from 'lucide-react';
import api from '../../lib/api';
import { formatGBP } from '../../lib/utils';

export function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [viewingCategory, setViewingCategory] = useState(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [order, setOrder] = useState(0);
  const [formError, setFormError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data.data || [];
    },
  });

  const categories = data || [];

  // Fetch all products so admin can view products belonging to any category
  const { data: allProductsData } = useQuery({
    queryKey: ['admin-products', ''],
    queryFn: async () => {
      const res = await api.get('/products/admin/all');
      return res.data.data || [];
    },
  });
  const allProducts = allProductsData || [];

  const openCreateModal = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setImage('https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80');
    setOrder(categories.length + 1);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setImage(cat.image || '');
    setOrder(cat.order || 0);
    setFormError('');
    setModalOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      setUploadingImage(true);
      const res = await api.post('/uploads/single', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success && res.data.url) {
        setImage(res.data.url);
      }
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploadingImage(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (editingCategory) {
        const res = await api.put(`/categories/${editingCategory._id}`, payload);
        return res.data;
      } else {
        const res = await api.post('/categories', payload);
        return res.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setModalOpen(false);
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || err.message || 'Error saving category');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/categories/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['public-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (err) => {
      alert(err.response?.data?.message || err.message || 'Cannot delete category');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Category name is required');
      return;
    }

    saveMutation.mutate({
      name: name.trim(),
      description: description.trim(),
      image,
      order: parseInt(order, 10) || 0,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900 tracking-tight">
            Category Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Organize modular dwellings into visual collections displayed on the homepage.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-xs shadow-md self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Category</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          <div className="col-span-full p-8 text-center text-slate-400">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-500">No categories found.</div>
        ) : (
          categories.map((cat) => (
            <div
              key={cat._id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div className="relative h-44 bg-slate-100">
                <img
                  src={cat.image || 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80'}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-[11px] font-bold text-white">
                  {cat.productCount} Designs
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-lg font-bold text-slate-900">{cat.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{cat.description}</p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span>Slug: {cat.slug}</span>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => setViewingCategory(cat)}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                      title="View Category Content"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openEditModal(cat)}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-brand-800"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            `Delete category "${cat.name}"? Warning: all products in this category will also be permanently deleted.`
                          )
                        ) {
                          deleteMutation.mutate(cat._id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Category Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-serif text-xl font-bold text-slate-900">
                {editingCategory ? `Edit Category` : 'New Category'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Luxury Garden Studios"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-700"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summary for visual cards..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Display Image</label>
                {image && (
                  <div className="relative mb-2 rounded-2xl overflow-hidden border border-slate-200 h-32 bg-slate-100">
                    <img src={image} alt="Category preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImage('')}
                      className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-slate-950/80 text-white text-[11px] font-semibold hover:bg-rose-600"
                    >
                      Remove Image
                    </button>
                  </div>
                )}
                <div className="flex items-center space-x-2 mb-2">
                  <label className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer border border-slate-200">
                    <UploadCloud className="w-3.5 h-3.5 inline mr-1 text-brand-700" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Display Order</label>
                <input
                  type="number"
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="pt-3 flex justify-end space-x-2">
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
                  className="px-5 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold shadow-md"
                >
                  {saveMutation.isPending ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Category Content Modal */}
      {viewingCategory && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between flex-shrink-0">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-brand-400 font-semibold">
                  Explore by Space & Category
                </p>
                <h3 className="font-serif text-xl font-bold">{viewingCategory.name}</h3>
              </div>
              <button onClick={() => setViewingCategory(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-5">
              {viewingCategory.image && (
                <div className="h-48 rounded-2xl overflow-hidden border border-slate-200">
                  <img
                    src={viewingCategory.image}
                    alt={viewingCategory.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              {viewingCategory.description && (
                <p className="text-sm text-slate-600 leading-relaxed">{viewingCategory.description}</p>
              )}

              <div className="border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Products in this Collection
                  </h4>
                  <a
                    href="/#categories"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 text-xs font-semibold text-brand-700 hover:underline"
                  >
                    <span>View on Homepage</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {(() => {
                  const catProducts = allProducts.filter(
                    (p) => (p.category?._id || p.category) === viewingCategory._id
                  );
                  if (catProducts.length === 0) {
                    return (
                      <div className="p-6 rounded-2xl bg-slate-50 text-center text-xs text-slate-500">
                        No products assigned to this category yet.
                      </div>
                    );
                  }
                  return (
                    <div className="space-y-2.5">
                      {catProducts.map((p) => (
                        <div
                          key={p._id}
                          className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/70"
                        >
                          <div className="flex items-center space-x-3">
                            <img
                              src={p.images?.[0] || ''}
                              alt={p.name}
                              className="w-11 h-11 rounded-lg object-cover bg-slate-200"
                            />
                            <div>
                              <p className="text-xs font-bold text-slate-900">{p.name}</p>
                              <p className="text-[11px] text-slate-500">
                                {formatGBP(p.price)} • {p.isPublished ? 'Published' : 'Draft'}
                              </p>
                            </div>
                          </div>
                          <Link
                            to={`/products/${p.slug || p._id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-brand-700"
                          >
                            <span>View</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
