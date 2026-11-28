import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, ArrowUpDown, Eye, Tag, AlertCircle } from 'lucide-react';
import api from '../../lib/api';
import { formatGBP } from '../../lib/utils';
import { AvailabilityBadge } from '../common/Badge';
import { ProductCardSkeleton } from '../common/Skeleton';

export function ProductCatalogue({ selectedCategory, onSelectCategory }) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const limit = 9;

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data.data || [];
    },
  });

  const categories = categoriesData || [];

  const { data, isLoading, isPlaceholderData } = useQuery({
    queryKey: ['public-products', { search, category: selectedCategory, sort, page }],
    queryFn: async () => {
      const params = new URLSearchParams({
        sort,
        page: String(page),
        limit: String(limit),
      });
      if (search.trim()) params.append('search', search.trim());
      if (selectedCategory && selectedCategory !== 'all') params.append('category', selectedCategory);

      const res = await api.get(`/products?${params.toString()}`);
      return res.data;
    },
    placeholderData: (prev) => prev,
  });

  const products = data?.data || [];
  const total = data?.total || 0;
  const totalPages = data?.pages || 1;

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleCategoryClick = (catSlug) => {
    onSelectCategory(catSlug);
    setPage(1);
  };

  return (
    <section id="catalogue" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold uppercase tracking-wider mb-3">
            <span>Official Catalogue &bull; USD ($) Pricing</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            Curated United States Modular Residences
          </h2>
          <p className="mt-4 text-slate-600 text-base leading-relaxed">
            Every dwelling is designed to passive standards with precision steel or timber frames.
            Submit your order request to receive a customized site feasibility report.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200/80 mb-10 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={handleSearchChange}
                placeholder="Search models, features, studios..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-700"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Sorting Dropdown */}
            <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
              <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
                <ArrowUpDown className="w-4 h-4" />
                <span>Sort by:</span>
              </div>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-700 cursor-pointer shadow-sm"
              >
                <option value="newest">Newest Releases</option>
                <option value="price_asc">Price: Low to High ($)</option>
                <option value="price_desc">Price: High to Low ($)</option>
                <option value="name_asc">Model Name (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none pt-2 border-t border-slate-200/60">
            <button
              onClick={() => handleCategoryClick('all')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                selectedCategory === 'all' || !selectedCategory
                  ? 'bg-brand-700 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              All Designs ({total})
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => handleCategoryClick(cat.slug)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  selectedCategory === cat.slug
                    ? 'bg-brand-700 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat.name} {cat.productCount ? `(${cat.productCount})` : ''}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 bg-slate-50 rounded-3xl border border-dashed border-slate-300">
            <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-serif font-bold text-slate-800">No modular dwellings found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Try adjusting your search criteria or clear category filters.
            </p>
            <button
              onClick={() => {
                setSearch('');
                onSelectCategory('all');
              }}
              className="mt-4 px-4 py-2 bg-brand-700 text-white text-xs font-semibold rounded-lg hover:bg-brand-800"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => {
              const hasPromo = product.promotionalPrice && product.promotionalPrice < product.price;
              const displayPrice = hasPromo ? product.promotionalPrice : product.price;

              return (
                <div
                  key={product._id}
                  className="group bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-2xl hover:border-brand-200 transition-all duration-300 flex flex-col"
                >
                  {/* Product Image */}
                  <div className="relative h-64 overflow-hidden bg-slate-100">
                    <img
                      src={
                        product.images && product.images.length > 0
                          ? product.images[0]
                          : 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80'
                      }
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Category pill */}
                    <div className="absolute top-4 left-4 z-10">
                      <span className="px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-[11px] font-semibold text-white tracking-wide uppercase">
                        {product.category?.name || 'Modular Home'}
                      </span>
                    </div>

                    {/* Promotional Badge */}
                    {hasPromo && (
                      <div className="absolute top-4 right-4 z-10">
                        <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold shadow-md">
                          <Tag className="w-3 h-3" />
                          <span>Special Offer</span>
                        </span>
                      </div>
                    )}

                    {/* Hover quick overlay */}
                    <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Link
                        to={`/products/${product.slug || product._id}`}
                        className="px-4 py-2 bg-white text-slate-900 rounded-xl font-semibold text-xs shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all flex items-center space-x-1.5"
                      >
                        <Eye className="w-4 h-4 text-brand-700" />
                        <span>View Specifications</span>
                      </Link>
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      {/* Availability status */}
                      <div className="mb-2">
                        <AvailabilityBadge status={product.availabilityStatus} />
                      </div>

                      {/* Product Name */}
                      <Link
                        to={`/products/${product.slug || product._id}`}
                        className="block font-serif text-xl font-bold text-slate-900 group-hover:text-brand-800 transition-colors"
                      >
                        {product.name}
                      </Link>

                      {/* Short Description */}
                      <p className="mt-2 text-xs sm:text-sm text-slate-500 line-clamp-2 leading-relaxed">
                        {product.shortDescription}
                      </p>
                    </div>

                    {/* Price in USD ($) and View Product button */}
                    <div className="pt-6 mt-4 border-t border-slate-100 flex items-end justify-between">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
                          Official Price (USD)
                        </span>
                        <div className="flex items-baseline space-x-2">
                          <span className="font-serif text-2xl font-bold text-slate-900">
                            {formatGBP(displayPrice)}
                          </span>
                          {hasPromo && (
                            <span className="text-sm text-slate-400 line-through">
                              {formatGBP(product.price)}
                            </span>
                          )}
                        </div>
                      </div>

                      <Link
                        to={`/products/${product.slug || product._id}`}
                        className="px-4 py-2.5 rounded-xl bg-brand-700 group-hover:bg-brand-800 text-white text-xs font-semibold shadow-md shadow-brand-700/20 transition-all"
                      >
                        View Product
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center space-x-2 mt-12">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold disabled:opacity-40 hover:bg-slate-50"
            >
              Previous
            </button>
            <span className="text-xs text-slate-600 px-3">
              Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold disabled:opacity-40 hover:bg-slate-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
