import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Layers } from 'lucide-react';
import api from '../../lib/api';

export function CategoriesSection({ onSelectCategory, selectedCategory }) {
  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data.data || [];
    },
  });

  const categories = data || [];

  if (isLoading) {
    return (
      <section id="categories" className="py-20 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-64 rounded-2xl bg-slate-200 animate-pulse"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (categories.length === 0) return null;

  return (
    <section id="categories" className="py-20 bg-slate-50 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-xs font-semibold uppercase tracking-wider mb-2">
              <Layers className="w-3.5 h-3.5 text-brand-700" />
              <span>Architectural Collections</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Explore by Space & Category
            </h2>
          </div>
          <p className="mt-3 md:mt-0 text-sm text-slate-600 max-w-md">
            Click any collection below to filter our available catalog of United States-manufactured dwellings.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat._id}
                onClick={() => {
                  onSelectCategory(cat.slug);
                  const catalogueElem = document.getElementById('catalogue');
                  if (catalogueElem) catalogueElem.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`group relative text-left rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 focus:outline-none flex flex-col h-80 ${
                  isSelected ? 'ring-4 ring-brand-700 shadow-lg' : 'border border-slate-200'
                }`}
              >
                {/* Background Image */}
                <div className="absolute inset-0 z-0">
                  <img
                    src={cat.image || 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80'}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent opacity-85 group-hover:opacity-75 transition-opacity" />
                </div>

                {/* Content Overlay */}
                <div className="relative z-10 p-6 flex flex-col justify-between h-full text-white">
                  {/* Top: Product Count Badge */}
                  <div className="flex justify-between items-start">
                    <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold uppercase tracking-wider text-white">
                      {cat.productCount} {cat.productCount === 1 ? 'Design' : 'Designs'}
                    </span>
                    <div className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white group-hover:bg-brand-600 group-hover:scale-110 transition-all">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Bottom: Name & Description */}
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-white group-hover:text-brand-300 transition-colors">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="mt-2 text-xs text-slate-300 line-clamp-2 font-light leading-relaxed">
                        {cat.description}
                      </p>
                    )}
                    <div className="mt-4 inline-flex items-center text-xs font-semibold text-brand-300 group-hover:text-white transition-colors">
                      <span>View Products</span>
                      <span className="ml-1 transition-transform group-hover:translate-x-1">&rarr;</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
