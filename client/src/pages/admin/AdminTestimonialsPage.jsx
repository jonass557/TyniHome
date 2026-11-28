import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquareQuote, Plus, Edit2, Trash2, Eye, EyeOff, Star, X, UploadCloud } from 'lucide-react';
import api from '../../lib/api';

export function AdminTestimonialsPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState(null);

  const [customerName, setCustomerName] = useState('');
  const [customerLocation, setCustomerLocation] = useState('New York, USA');
  const [customerRole, setCustomerRole] = useState('Verified Client');
  const [customerPhoto, setCustomerPhoto] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [starRating, setStarRating] = useState(5);
  const [publicationDate, setPublicationDate] = useState(new Date().toISOString().slice(0, 10));
  const [isPublished, setIsPublished] = useState(true);
  const [formError, setFormError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-testimonials'],
    queryFn: async () => {
      const res = await api.get('/testimonials');
      return res.data.data || [];
    },
  });

  const testimonials = data || [];

  const openCreateModal = () => {
    setEditingTestimonial(null);
    setCustomerName('');
    setCustomerLocation('New York, United States');
    setCustomerRole('Verified Buyer');
    setCustomerPhoto('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80');
    setReviewText('');
    setStarRating(5);
    setPublicationDate(new Date().toISOString().slice(0, 10));
    setIsPublished(true);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (t) => {
    setEditingTestimonial(t);
    setCustomerName(t.customerName);
    setCustomerLocation(t.customerLocation || '');
    setCustomerRole(t.customerRole || '');
    setCustomerPhoto(t.customerPhoto || '');
    setReviewText(t.reviewText);
    setStarRating(t.starRating || 5);
    setPublicationDate(t.publicationDate ? new Date(t.publicationDate).toISOString().slice(0, 10) : '');
    setIsPublished(Boolean(t.isPublished));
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
        setCustomerPhoto(res.data.url);
      }
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploadingImage(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (editingTestimonial) {
        const res = await api.put(`/testimonials/${editingTestimonial._id}`, payload);
        return res.data;
      } else {
        const res = await api.post('/testimonials', payload);
        return res.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-testimonials'] });
      queryClient.invalidateQueries({ queryKey: ['public-testimonials'] });
      setModalOpen(false);
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || err.message || 'Error saving testimonial');
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.patch(`/testimonials/${id}/toggle-publish`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-testimonials'] });
      queryClient.invalidateQueries({ queryKey: ['public-testimonials'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/testimonials/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-testimonials'] });
      queryClient.invalidateQueries({ queryKey: ['public-testimonials'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName.trim() || !reviewText.trim()) {
      setFormError('Customer name and review text are required');
      return;
    }

    saveMutation.mutate({
      customerName: customerName.trim(),
      customerLocation: customerLocation.trim(),
      customerRole: customerRole.trim(),
      customerPhoto: customerPhoto.trim(),
      reviewText: reviewText.trim(),
      starRating: parseInt(starRating, 10) || 5,
      publicationDate: new Date(publicationDate),
      isPublished,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900 tracking-tight">
            Customer Testimonials
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Curate and manage verified customer reviews displayed in the homepage carousel.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-xs shadow-md self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Client Testimonial</span>
        </button>
      </div>

      {/* Testimonials List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          <div className="col-span-full p-8 text-center text-slate-400">Loading testimonials...</div>
        ) : testimonials.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-500">No testimonials created yet.</div>
        ) : (
          testimonials.map((t) => (
            <div
              key={t._id}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-200 flex-shrink-0">
                  <img
                    src={t.customerPhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                    alt={t.customerName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif font-bold text-base text-slate-900">{t.customerName}</h3>
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < (t.starRating || 5) ? 'fill-amber-400' : 'fill-slate-200 text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">{t.customerLocation} &bull; {t.customerRole}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Date: {new Date(t.publicationDate || t.createdAt).toLocaleDateString('en-US')}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-700 italic bg-slate-50 p-4 rounded-xl border border-slate-100 font-serif leading-relaxed">
                "{t.reviewText}"
              </p>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs">
                <button
                  onClick={() => togglePublishMutation.mutate(t._id)}
                  className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    t.isPublished
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {t.isPublished ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  <span>{t.isPublished ? 'Published on Homepage' : 'Unpublished (Draft)'}</span>
                </button>

                <div className="flex space-x-2">
                  <button
                    onClick={() => openEditModal(t)}
                    className="p-1.5 text-slate-500 hover:text-brand-800 hover:bg-slate-100 rounded-lg"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete testimonial from ${t.customerName}?`)) {
                        deleteMutation.mutate(t._id);
                      }
                    }}
                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Testimonial Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-serif text-xl font-bold text-slate-900">
                {editingTestimonial ? 'Edit Testimonial' : 'Create Client Testimonial'}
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Customer Full Name *</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Sarah & Oliver Jenkins"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={customerLocation}
                    onChange={(e) => setCustomerLocation(e.target.value)}
                    placeholder="e.g. Kensington, New York"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Client Role / Subtitle</label>
                  <input
                    type="text"
                    value={customerRole}
                    onChange={(e) => setCustomerRole(e.target.value)}
                    placeholder="e.g. Verified Homeowner"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Star Rating (1 - 5)</label>
                  <select
                    value={starRating}
                    onChange={(e) => setStarRating(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                  >
                    <option value="5">5 Stars (Exceptional)</option>
                    <option value="4">4 Stars (Very Good)</option>
                    <option value="3">3 Stars (Good)</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Customer Photo</label>
                <div className="flex items-center space-x-2 mb-2">
                  <label className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer border border-slate-200">
                    <UploadCloud className="w-3.5 h-3.5 inline mr-1 text-brand-700" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Photo'}</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
                <input
                  type="url"
                  value={customerPhoto}
                  onChange={(e) => setCustomerPhoto(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Review Text *</label>
                <textarea
                  rows={4}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Write the customer's feedback and architectural experience..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-serif italic"
                  required
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Publication Date</label>
                  <input
                    type="date"
                    value={publicationDate}
                    onChange={(e) => setPublicationDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center space-x-2 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      className="w-4 h-4 text-brand-700 rounded"
                    />
                    <span className="font-semibold text-slate-800">Publish immediately</span>
                  </label>
                </div>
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
                  {saveMutation.isPending ? 'Saving...' : 'Save Testimonial'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
